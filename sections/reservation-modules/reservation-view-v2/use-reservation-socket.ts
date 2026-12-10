'use client';

import type { LiveSocketStatus } from '@/components/common/live-indicator';
import { SocketUrl } from '@/constant/constant';
import { userReservationsApi } from '@/store/Reducer/user-reservations-api';
import type { RootState } from '@/store/store';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io, type Socket } from 'socket.io-client';
import type { UserType } from './types';

// Live reservation updates for Reservation Management (the reservation side of
// order-management-v2/use-order-socket.ts). The socket is a signal, never a
// source of rows: every RESERVATION_UPDATE invalidates the 'user-reservations'
// tag, so the list, the week view and the Need confirmation dots refetch with
// their current filters, keeping the current rows on screen meanwhile.

export const RESERVATION_SOCKET_NAMESPACE: Record<UserType, string> = {
  'super-admin': '/admin/reservations',
  organizer: '/organizer/reservations',
};

const LOG_PREFIX = '[reservations-socket]';
// Updates arriving close together (a bulk change) become one refetch.
const REFETCH_COALESCE_MS = 400;
const RECONNECTION_ATTEMPTS = 10;

/** Returns the connection state for the Live indicator (as the order socket does). */
export const useReservationSocket = ({
  userType,
  organizationId,
}: {
  userType: UserType;
  organizationId?: string;
}): { status: LiveSocketStatus } => {
  const [status, setStatus] = useState<LiveSocketStatus>('idle');
  const dispatch = useDispatch();
  // The admin/organizer placing the connection (same lookup as the order socket).
  const userId = useSelector((state: RootState) => {
    const user = state.userSlice?.user as { basicInfo?: { _id?: string }; _id?: string; id?: string } | null | undefined;
    return user?.basicInfo?._id || user?._id || user?.id;
  });

  useEffect(() => {
    if (!SocketUrl || !userId || !organizationId) {
      setStatus('idle');
      return;
    }

    const url = `${SocketUrl}${RESERVATION_SOCKET_NAMESPACE[userType]}`;
    setStatus('connecting');
    const socket: Socket = io(url, {
      query: { userId, organizationId },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: RECONNECTION_ATTEMPTS,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 10_000,
    });

    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleRefetch = () => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        dispatch(userReservationsApi.util.invalidateTags(['user-reservations']));
      }, REFETCH_COALESCE_MS);
    };

    socket.on('connect', () => {
      console.log(`${LOG_PREFIX} connected`, { id: socket.id, url, organizationId });
      setStatus('connected');
    });
    socket.on('disconnect', (reason) => {
      console.warn(`${LOG_PREFIX} disconnected —`, reason);
      setStatus('disconnected');
    });
    // `warn`, not `error`: socket.io retries on its own and the indicator says so.
    socket.on('connect_error', (error) => {
      console.warn(`${LOG_PREFIX} connection error —`, error?.message || error, { url });
      setStatus('error');
    });
    socket.io.on('reconnect_attempt', () => setStatus('connecting'));
    socket.io.on('reconnect_failed', () => setStatus('error'));
    socket.on('RESERVATION_UPDATE', (message: { reservationId?: string; status?: string }) => {
      console.log(`${LOG_PREFIX} RESERVATION_UPDATE`, message?.reservationId, message?.status);
      scheduleRefetch();
    });

    return () => {
      if (timer) clearTimeout(timer);
      socket.removeAllListeners();
      socket.io.off('reconnect_attempt');
      socket.io.off('reconnect_failed');
      socket.disconnect();
      setStatus('idle');
    };
  }, [userType, organizationId, userId, dispatch]);

  return { status };
};

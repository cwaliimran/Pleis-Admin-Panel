import { PayoutStatement } from '../types/types';

const escapeXml = (value: string) =>
  value.replace(
    /[<>&"']/g,
    (character) =>
      ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&apos;',
      })[character] ?? character
  );

export const downloadStatement = (statement: PayoutStatement) => {
  if (!statement.fileName || statement.controlSum === null) return;

  const transfers = statement.lines.filter((line) => line.kind === 'organizer' || line.kind === 'commission');
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<DemoSettlement>',
    `  <MessageId>${escapeXml(statement.msgId ?? '')}</MessageId>`,
    ...(statement.executionDate ? [`  <ExecutionDate>${escapeXml(statement.executionDate)}</ExecutionDate>`] : []),
    `  <TransferCount>${transfers.length}</TransferCount>`,
    `  <ControlSum currency="EUR">${statement.controlSum.toFixed(2)}</ControlSum>`,
    ...transfers.map(
      (line) =>
        `  <Transfer><Beneficiary>${escapeXml(line.beneficiary)}</Beneficiary><Amount currency="EUR">${line.amount.toFixed(2)}</Amount></Transfer>`
    ),
    '</DemoSettlement>',
  ].join('\n');

  const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `demo-${statement.fileName}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

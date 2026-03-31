export const parseBackendDateTime = (value?: string | null): Date | undefined => {
  if (!value) return undefined;

  const normalizedInput = value.trim().replace(' ', 'T');
  // JS Date parsing can fail with >3 fractional second digits; trim nanos to millis.
  const truncatedFraction = normalizedInput.replace(/\.(\d{3})\d+/, '.$1');

  // Spring LocalDateTime is serialized without timezone; backend stores UTC.
  const hasTimeZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(truncatedFraction);
  const normalized = hasTimeZone ? truncatedFraction : `${truncatedFraction}Z`;
  const dt = new Date(normalized);

  return Number.isNaN(dt.getTime()) ? undefined : dt;
};

export const getBackendDateTimestamp = (value?: string | null): number => {
  const dt = parseBackendDateTime(value);
  return dt ? dt.getTime() : 0;
};


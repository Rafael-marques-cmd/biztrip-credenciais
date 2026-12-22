export const controlStyles = {
  width: '100%',
  height: 52,
  padding: '0 $4',
  border: '1px solid $border',
  borderRadius: '$md',
  background: '$surface',
  fontSize: '$md',
  '&:focus-visible': { outline: '2px solid $colors$primary600', outlineOffset: -1 },
  '&[aria-invalid="true"]': { borderColor: '$danger' },
  '&:disabled': { background: '$bgPage', color: '$textMuted', cursor: 'not-allowed' },
  '&:read-only:not(button)': { background: '$bgPage' },
}

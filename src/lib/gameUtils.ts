export function generatePin(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function getGameUrl(pin: string): string {
  return `${window.location.origin}/play/${pin}`;
}

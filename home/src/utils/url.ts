const baseUrl = 'https://2228-2405-9800-b900-b9c7-3945-602b-2455-b786.ngrok-free.app'

export function url(...path: string[]) {
  return new URL(path.join('/'), baseUrl).toString()
}

export * from './isProd'
export * from './crypto'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CallbackWapper = (callback?: (err?: Error) => void) => any
export function callbackWrapper(callback: CallbackWapper) {
  return new Promise<void>((resolve, reject) => {
    callback((e) => e ? reject(e) : resolve())
  })
}

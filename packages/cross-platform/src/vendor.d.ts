// cross-spawn ships its cmd.exe escaping helpers without type declarations.
declare module 'cross-spawn/lib/util/escape.js' {
  const escape: {
    batchCommand: (command: string) => string
    argument: (argument: string) => string
  }
  export default escape
}

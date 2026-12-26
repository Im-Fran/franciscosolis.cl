import 'i18next'

declare module 'i18next' {
  interface CustomTypeOptions {
    /*
     * i18next 27 turns this on by default, which rejects the `(key: string, options?) => string`
     * wrappers used to pass `t` around. Keys are not typed here, so it would check nothing else.
     */
    strictInterpolationChecks: false
  }
}

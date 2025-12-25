declare module 'abcjs' {
  interface RenderOptions {
    responsive?: 'resize' | string
    add_classes?: boolean
    staffwidth?: number
    scale?: number
    paddingtop?: number
    paddingbottom?: number
    paddingleft?: number
    paddingright?: number
    clickListener?: (abcElem: any, tuneNumber: number, classes: string, analysis: any, drag: any) => void
  }

  export function renderAbc(
    target: string | HTMLElement,
    abc: string,
    options?: RenderOptions
  ): any[]
}
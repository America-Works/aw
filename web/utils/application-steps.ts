import Markdoc, { type Node } from '@markdoc/markdoc'

// The chat renderer displays list numbers literally. Markdoc emits "1." for
// every item, so number each run explicitly while retaining links and bold.
export function formatApplicationSteps(node: Node) {
  let step = 0
  return Markdoc.format(node).trim().split('\n').map(line => {
    if (/^1\. /.test(line)) return line.replace(/^1\./, `${++step}.`)
    if (line && !/^\s/.test(line)) step = 0
    return line
  }).join('\n')
}

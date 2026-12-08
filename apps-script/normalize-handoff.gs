/**
 * Normalise the two "Access ..." lead lines that inherited a heading style
 * from their placeholder paragraphs.
 */
function normalizeHandoff() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }
  function normal(prefix) {
    var r = body.findText(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!r) { log.push('missing: ' + prefix); return; }
    var p = paraOf(r);
    p.setHeading(DocumentApp.ParagraphHeading.NORMAL);
    var t = p.editAsText();
    t.setBold(false);
    t.setFontSize(11);
    t.setFontFamily('Montserrat');
    log.push('normalised: ' + prefix.slice(0, 28));
  }

  normal('potential-user directory');
  normal('Companion interview tracker');
  normal('Live prototype');

  Logger.log(log.join('\n'));
  return log.join('\n');
}

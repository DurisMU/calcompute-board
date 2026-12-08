/**
 * Final polish for the handoff doc:
 * - unbolds the first paragraph of each filled section
 * - moves the pop-up caption below the image
 *
 * Pure ASCII source.
 */
function polishHandoff() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }
  function unbold(prefix) {
    var r = body.findText(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!r) { log.push('missing: ' + prefix); return; }
    var p = paraOf(r);
    p.editAsText().setBold(false);
    log.push('unbolded: ' + prefix.slice(0, 30));
  }

  unbold('The CalCompute Landscape Survey is the consortium');
  unbold('CalCompute networks reach the institutions');
  unbold('The directory helps a user find an existing');

  var cr = body.findText('The pop-up over the California Compute Directory');
  if (cr) {
    var cap = paraOf(cr);
    var text = cap.getText();
    body.removeChild(cap);
    var imgIdx = -1;
    for (var i = 0; i < body.getNumChildren(); i++) {
      var el = body.getChild(i);
      if (el.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
      if (el.asParagraph().findElement(DocumentApp.ElementType.INLINE_IMAGE)) { imgIdx = i; break; }
    }
    if (imgIdx >= 0) {
      var np = body.insertParagraph(imgIdx + 1, text);
      np.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      np.editAsText().setItalic(true).setFontSize(9).setForegroundColor('#6d6257');
      log.push('caption moved below image');
    }
  }

  Logger.log(log.join('\n'));
  return log.join('\n');
}

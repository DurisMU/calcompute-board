/**
 * Move the pop-up caption back under the correct image.
 * The earlier pass matched the first inline image in the document,
 * which belongs to the MVP section, not the 4.3 prototype.
 */
function fixCaption() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }

  var text = 'The pop-up over the California Compute Directory. Take the survey opens the two-minute eligibility survey.';
  var r = body.findText('The pop-up over the California Compute Directory');
  if (r) {
    var old = paraOf(r);
    text = old.getText();
    body.removeChild(old);
    log.push('removed old caption');
  }

  var start = -1;
  for (var i = 0; i < body.getNumChildren(); i++) {
    var el = body.getChild(i);
    if (el.getType() === DocumentApp.ElementType.PARAGRAPH && el.asParagraph().getText().trim() === 'Prototype') start = i;
  }
  if (start < 0) { log.push('no Prototype heading'); Logger.log(log.join('\n')); return log.join('\n'); }

  var target = -1;
  for (var j = start + 1; j < body.getNumChildren(); j++) {
    var e2 = body.getChild(j);
    if (e2.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    if (e2.asParagraph().findElement(DocumentApp.ElementType.INLINE_IMAGE)) { target = j; break; }
  }
  if (target >= 0) {
    var np = body.insertParagraph(target + 1, text);
    np.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    np.editAsText().setItalic(true).setFontSize(9).setForegroundColor('#6d6257');
    log.push('caption placed after 4.3 image');
  } else {
    log.push('no image after Prototype heading');
  }

  Logger.log(log.join('\n'));
  return log.join('\n');
}

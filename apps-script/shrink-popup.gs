/**
 * Shrink the pop-up image and re-place its caption directly below it,
 * so the two stay on the same page.
 */
function shrinkPopup() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];
  var CAPTION = 'The pop-up over the California Compute Directory. Take the survey opens the two-minute eligibility survey.';

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }

  var r = body.findText('The pop-up over the California Compute Directory');
  if (r) { body.removeChild(paraOf(r)); log.push('caption removed'); }

  var start = -1;
  for (var i = 0; i < body.getNumChildren(); i++) {
    var el = body.getChild(i);
    if (el.getType() === DocumentApp.ElementType.PARAGRAPH && el.asParagraph().getText().trim() === 'Prototype') start = i;
  }
  var imgPara = -1;
  for (var j = start + 1; j < body.getNumChildren(); j++) {
    var e2 = body.getChild(j);
    if (e2.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    if (e2.asParagraph().findElement(DocumentApp.ElementType.INLINE_IMAGE)) { imgPara = j; break; }
  }
  if (imgPara < 0) { log.push('image not found'); Logger.log(log.join('\n')); return log.join('\n'); }

  var p = body.getChild(imgPara).asParagraph();
  var img = null;
  for (var k = 0; k < p.getNumChildren(); k++) {
    var ch = p.getChild(k);
    if (ch.getType() === DocumentApp.ElementType.INLINE_IMAGE) { img = ch.asInlineImage(); break; }
  }
  if (!img) { log.push('image element not found'); Logger.log(log.join('\n')); return log.join('\n'); }
  img.setWidth(380);
  log.push('image resized: ' + img.getWidth() + 'x' + img.getHeight());

  var cap = body.insertParagraph(imgPara + 1, CAPTION);
  cap.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  cap.editAsText().setItalic(true).setFontSize(9).setForegroundColor('#6d6257');
  log.push('caption placed');

  Logger.log(log.join('\n'));
  return log.join('\n');
}

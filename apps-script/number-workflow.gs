/** Rebuild the workflow list as explicit numbered paragraphs (left aligned). */
function numberWorkflowManually() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var start = -1, end = -1;
  for (var i = 0; i < body.getNumChildren(); i++) {
    var ch = body.getChild(i);
    if (ch.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var tx = ch.asParagraph().getText().trim();
    if (tx === 'Proposed User Workflow') start = i;
    if (tx === 'Prototype') end = i;
  }
  if (start < 0 || end < 0) { Logger.log('markers missing'); return 'markers missing'; }

  var texts = [];
  var indices = [];
  for (var j = start + 1; j < end; j++) {
    var el = body.getChild(j);
    if (el.getType() === DocumentApp.ElementType.LIST_ITEM) {
      texts.push(el.asListItem().getText());
      indices.push(j);
    }
  }
  for (var k = indices.length - 1; k >= 0; k--) body.removeChild(body.getChild(indices[k]));

  for (var n = 0; n < texts.length; n++) {
    var p = body.insertParagraph(start + 1 + n, (n + 1) + '. ' + texts[n]);
    p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    p.setIndentStart(36);
    p.setIndentFirstLine(0);
    p.setSpacingBefore(6);
    p.setSpacingAfter(6);
    var t = p.editAsText();
    t.setFontFamily('Montserrat');
    t.setFontSize(11);
    t.setBold(false);
    t.setForegroundColor('#000000');
  }
  Logger.log('rebuilt ' + texts.length + ' steps');
  return 'rebuilt ' + texts.length + ' steps';
}

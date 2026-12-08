/** Restore the numbered "Proposed User Workflow" list after the typography pass. */
function restoreWorkflowNumbers() {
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
  var log = [];
  for (var j = start + 1; j < end; j++) {
    var el = body.getChild(j);
    if (el.getType() !== DocumentApp.ElementType.LIST_ITEM) continue;
    var li = el.asListItem();
    li.setGlyphType(DocumentApp.GlyphType.NUMBER);
    li.setNestingLevel(0);
    li.setIndentStart(36);
    li.setIndentFirstLine(18);
    li.setSpacingBefore(6);
    li.setSpacingAfter(6);
    li.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    var t = li.editAsText();
    t.setFontFamily('Montserrat');
    t.setFontSize(11);
    t.setBold(false);
    t.setForegroundColor('#000000');
    log.push('numbered: ' + li.getText().slice(0, 28));
  }
  Logger.log(log.join('\n'));
  return log.join('\n');
}

/** Final typography pass for 4.x: Montserrat on H3 labels, lists and body. */
function polish4x() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var labels = {
    'Purpose': 1, 'Development Process': 1, 'Key Findings and Feedback': 1,
    'Limitations': 1, 'Opportunities for Future Use': 1, 'Dataset Overview': 1,
    'Instructions for Use and Maintenance': 1, 'Proposed User Workflow': 1,
    'Prototype': 1, 'Limitations and Implementation Considerations': 1
  };
  var start = -1, end = body.getNumChildren();
  for (var i = 0; i < body.getNumChildren(); i++) {
    var ch = body.getChild(i);
    if (ch.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var tx = ch.asParagraph().getText().trim();
    if (tx.indexOf('4.1. Survey Feedback') === 0) start = i;
    if (tx.indexOf('7. Final Recommendations') === 0) end = i;
  }
  var log = [];
  if (start < 0) { Logger.log('start missing'); return 'start missing'; }

  for (var j = start; j < end; j++) {
    var el = body.getChild(j);
    var type = el.getType();
    if (type === DocumentApp.ElementType.PARAGRAPH) {
      var p = el.asParagraph();
      var t = p.getText().trim();
      if (p.getHeading() === DocumentApp.ParagraphHeading.HEADING3 && labels[t]) {
        var ht = p.editAsText();
        ht.setFontFamily('Montserrat');
        ht.setBold(true);
        ht.setForegroundColor('#000000');
        log.push('H3 font: ' + t);
      }
    } else if (type === DocumentApp.ElementType.LIST_ITEM) {
      var li = el.asListItem();
      li.setGlyphType(DocumentApp.GlyphType.BULLET);
      li.setNestingLevel(0);
      li.setIndentStart(36);
      li.setIndentFirstLine(18);
      li.setSpacingBefore(12);
      li.setSpacingAfter(12);
      li.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
      var lt = li.editAsText();
      lt.setFontFamily('Montserrat');
      lt.setFontSize(11);
      lt.setBold(false);
      lt.setForegroundColor('#000000');
      log.push('list item: ' + li.getText().slice(0, 24));
    }
  }
  Logger.log(log.join('\n'));
  return log.join('\n');
}

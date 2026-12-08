/** Restore the 4.x sub-section labels as Heading 3, matching sections 1-3. */
function restoreSubheads() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var labels = {
    'Purpose': 1,
    'Development Process': 1,
    'Key Findings and Feedback': 1,
    'Limitations': 1,
    'Opportunities for Future Use': 1,
    'Dataset Overview': 1,
    'Instructions for Use and Maintenance': 1,
    'Proposed User Workflow': 1,
    'Prototype': 1,
    'Limitations and Implementation Considerations': 1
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
  if (start < 0) { Logger.log('start not found'); return 'start not found'; }
  for (var j = start; j < end; j++) {
    var el = body.getChild(j);
    if (el.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var p = el.asParagraph();
    var t = p.getText().trim();
    if (labels[t]) {
      p.setHeading(DocumentApp.ParagraphHeading.HEADING3);
      p.editAsText().setBold(true);
      log.push('H3: ' + t);
    }
  }
  Logger.log(log.join('\n'));
  return log.join('\n');
}

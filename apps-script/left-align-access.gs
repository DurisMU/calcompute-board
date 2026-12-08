/** Access lines must be left-aligned, like "Access the dashboard:" in section 3. */
function leftAlignAccess() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var prefixes = [
    'Access the ', 'Interview tracker:', 'Question review workbook:',
    'Full directory:', 'Survey:', 'Result preview:', 'Source code:'
  ];
  var log = [];
  for (var i = 0; i < body.getNumChildren(); i++) {
    if (body.getChild(i).getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var p = body.getChild(i).asParagraph();
    var t = p.getText().trim();
    for (var k = 0; k < prefixes.length; k++) {
      if (t.indexOf(prefixes[k]) === 0) {
        p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
        log.push('LEFT: ' + t.slice(0, 32));
        break;
      }
    }
  }
  Logger.log(log.join('\n'));
  return log.join('\n');
}

/**
 * Match the formatting of the handoff document's earlier sections:
 * - justified body text, Montserrat 11, 1.5 spacing, 12pt after
 * - real bullet list items instead of literal bullets
 * - bold "Access ...:" labels with the link on the same line
 * - borderless table with a red bold header and bold first column
 * - removes the figure caption (the document uses uncaptioned images)
 */
function matchDocFormat() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];

  var URL_REVIEW = 'https://docs.google.com/spreadsheets/d/10HaZtrq6t1HiLgIgUgdfJ002cap8WjqX/edit';
  var URL_DIR = 'https://docs.google.com/spreadsheets/d/1kUopNd6rsNeqtvCIJw06wipsHZczDl7k/edit';
  var URL_TRACKER = 'https://docs.google.com/spreadsheets/d/1BoxpCBLDZLlVNipV1rTCTrV0xk9Yrfgl/edit';
  var URL_POPUP = 'https://durismu.github.io/calcompute-access-demo/popup.html';
  var URL_DEMO = 'https://durismu.github.io/calcompute-access-demo/';
  var URL_SURVEY = 'https://durismu.github.io/calcompute-access-demo/survey/';
  var URL_RESULT = 'https://durismu.github.io/calcompute-access-demo/survey/?demo=support';
  var URL_REPO = 'https://github.com/DurisMU/calcompute-access-demo';

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }
  function find(match) {
    return body.findText(match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }
  function styleText(t) {
    t.setFontFamily('Montserrat');
    t.setFontSize(11);
    t.setForegroundColor('#000000');
    t.setBold(false);
  }

  var start = -1, end = -1;
  for (var i = 0; i < body.getNumChildren(); i++) {
    var ch = body.getChild(i);
    if (ch.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var tx = ch.asParagraph().getText().trim();
    if (tx.indexOf('4.1. Survey Feedback') === 0) start = i;
    if (tx.indexOf('7. Final Recommendations') === 0) end = i;
  }
  if (start < 0) { log.push('section start not found'); }
  if (end < 0) end = body.getNumChildren();

  /* 1. body paragraphs */
  if (start >= 0) {
    for (var j = start; j < end; j++) {
      var el = body.getChild(j);
      if (el.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
      var p = el.asParagraph();
      if (p.getHeading() !== DocumentApp.ParagraphHeading.NORMAL) continue;
      var text = p.getText();
      if (!text || text.indexOf('\u2022') === 0) continue;
      p.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
      p.setLineSpacing(1.5);
      p.setSpacingBefore(12);
      p.setSpacingAfter(12);
      styleText(p.editAsText());
    }
    log.push('body styled');
  }

  /* 2. literal bullets -> list items */
  if (start >= 0) {
    for (var k = end - 1; k >= start; k--) {
      var e2 = body.getChild(k);
      if (e2.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
      var p2 = e2.asParagraph();
      var t2 = p2.getText();
      if (t2.indexOf('\u2022') !== 0) continue;
      var content = t2.replace(/^\u2022\s*/, '');
      body.removeChild(p2);
      var li = body.insertListItem(k, content);
      li.setGlyphType(DocumentApp.GlyphType.BULLET);
      li.setNestingLevel(0);
      li.setIndentStart(36);
      li.setIndentFirstLine(18);
      li.setSpacingBefore(12);
      li.setSpacingAfter(12);
      li.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
      styleText(li.editAsText());
      log.push('bullet: ' + content.slice(0, 24));
    }
  }

  /* 3. access lines: bold label + link */
  function relabel(match, label, url) {
    var r = find(match);
    if (!r) { log.push('missing: ' + match); return; }
    var p = paraOf(r);
    var txt = label + url;
    p.setText(txt);
    p.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
    p.setLineSpacing(1.5);
    p.setSpacingBefore(12);
    p.setSpacingAfter(12);
    var t = p.editAsText();
    styleText(t);
    t.setBold(0, label.length - 1, true);
    t.setLinkUrl(label.length, txt.length - 1, url);
    log.push('relabelled: ' + label.trim());
  }
  relabel('Question review workbook', 'Question review workbook: ', URL_REVIEW);
  relabel('potential-user directory', 'Access the resource: ', URL_DIR);
  relabel('Companion interview tracker', 'Interview tracker: ', URL_TRACKER);
  relabel('popup only (Miro embed', 'Access the prototype: ', URL_POPUP);
  relabel('Full directory', 'Full directory: ', URL_DEMO);
  relabel('Survey: https', 'Survey: ', URL_SURVEY);
  relabel('Result preview', 'Result preview: ', URL_RESULT);
  relabel('Source code', 'Source code: ', URL_REPO);

  /* 4. table */
  for (var m = start; m < end; m++) {
    var e3 = body.getChild(m);
    if (e3.getType() !== DocumentApp.ElementType.TABLE) continue;
    var tbl = e3.asTable();
    try { tbl.setBorderWidth(0); } catch (e) {}
    for (var r = 0; r < tbl.getNumRows(); r++) {
      for (var c = 0; c < tbl.getRow(r).getNumCells(); c++) {
        var cell = tbl.getRow(r).getCell(c);
        try { cell.setBackgroundColor('#ffffff'); } catch (e) {}
        var ct = cell.editAsText();
        styleText(ct);
        if (r === 0) {
          ct.setBold(true);
          ct.setForegroundColor('#cc0000');
        } else {
          ct.setBold(c === 0);
          ct.setForegroundColor('#000000');
        }
      }
    }
    log.push('table styled');
    break;
  }

  /* 5. remove figure caption */
  var cap = find('The pop-up over the California Compute Directory');
  if (cap) { body.removeChild(paraOf(cap)); log.push('caption removed'); }

  Logger.log(log.join('\n'));
  return log.join('\n');
}

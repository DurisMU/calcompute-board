/** Log paragraph/text formatting for reference and newly written sections. */
function inspectStyles() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var out = [];

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }
  function dump(label, prefix) {
    var r = body.findText(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!r) { out.push(label + ': MISSING'); return; }
    var p = paraOf(r);
    var t = p.editAsText();
    out.push(label + ': ' + JSON.stringify({
      heading: p.getHeading().toString(),
      align: p.getAlignment().toString(),
      line: p.getLineSpacing(),
      before: p.getSpacingBefore(),
      after: p.getSpacingAfter(),
      indFirst: p.getIndentFirstLine(),
      indStart: p.getIndentStart(),
      font: t.getFontFamily(0),
      size: t.getFontSize(0),
      bold: t.isBold(0),
      italic: t.isItalic(0),
      color: t.getForegroundColor(0)
    }));
  }

  dump('ref body 2.2', 'Our research was therefore guided by the following question');
  dump('ref body 1', 'Guided by our research question');
  dump('my 4.1 body', 'The CalCompute Landscape Survey is the consortium');
  dump('my 4.1 bullet', '\u2022 Length and burden');
  dump('my 4.2 body', 'CalCompute networks reach the institutions');
  dump('my 4.3 body', 'The prototype was derived from the four equity');
  dump('my access', 'Live prototype');

  var rl = body.findText('Categorizes potential CalCompute users');
  if (rl) {
    var li = rl.getElement();
    while (li && li.getType() !== DocumentApp.ElementType.LIST_ITEM) li = li.getParent();
    if (li) {
      out.push('ref list: ' + JSON.stringify({
        glyph: li.asListItem().getGlyphType().toString(),
        nest: li.asListItem().getNestingLevel(),
        line: li.asListItem().getLineSpacing(),
        before: li.asListItem().getSpacingBefore(),
        after: li.asListItem().getSpacingAfter(),
        indFirst: li.asListItem().getIndentFirstLine(),
        indStart: li.asListItem().getIndentStart(),
        size: li.editAsText().getFontSize(0)
      }));
    }
  }

  for (var i = 0; i < body.getNumChildren(); i++) {
    var ch = body.getChild(i);
    if (ch.getType() === DocumentApp.ElementType.TABLE) {
      var tbl = ch.asTable();
      var h = tbl.getRow(0).getCell(0);
      var d = tbl.getRow(1).getCell(0);
      out.push('table header: ' + JSON.stringify({
        bg: h.getBackgroundColor(),
        size: h.editAsText().getFontSize(0),
        bold: h.editAsText().isBold(0),
        color: h.editAsText().getForegroundColor(0),
        font: h.editAsText().getFontFamily(0)
      }));
      out.push('table data: ' + JSON.stringify({
        bg: d.getBackgroundColor(),
        size: d.editAsText().getFontSize(0),
        bold: d.editAsText().isBold(0),
        font: d.editAsText().getFontFamily(0)
      }));
      break;
    }
  }

  Logger.log(out.join('\n'));
  return out.join('\n');
}

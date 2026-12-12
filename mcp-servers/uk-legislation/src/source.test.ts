import test from "node:test";
import assert from "node:assert/strict";
import {bodyText, legislationUrl, nextPage, origin, readSource, sourceLines, titleFeed} from "./source.js";

test("the requested year is part of the feed path, with and without a type", () => {
  assert.equal(titleFeed("A & B", "ukpga", 2006), origin + "/ukpga/2006/data.feed?title=A%20%26%20B");
  assert.equal(titleFeed("Act", undefined, 2006), origin + "/all/2006/data.feed?title=Act");
  assert.equal(titleFeed("Act"), origin + "/all/data.feed?title=Act");
});

test("recognises paginated feeds and rejects missing or malformed official data", () => {
  const url = titleFeed("Act");
  const page = readSource(`<feed><link rel="self"/><link rel="next" href="${url}&amp;page=2"/></feed>`, url);
  assert.equal(nextPage(page.feed), url + "&page=2");
  assert.equal(nextPage({}), "");
  assert.throws(() => readSource("<html>Unavailable</html>", url), /Expected feed/);
  assert.throws(() => readSource("<feed><entry>", url), /invalid XML/);
  assert.throws(() => bodyText("<Legislation/>"), /No body/);
});

test("retains mixed-content order, SI body, instrument kind and version", () => {
  const endpoint = legislationUrl("uksi", 2015, 1833, "2", "regulation");
  const version = origin + "/uksi/2015/1833/regulation/2/made";
  assert.equal(endpoint, origin + "/uksi/2015/1833/regulation/2/data.xml");
  const xml = `<Legislation><Metadata><dc:identifier>${version}</dc:identifier></Metadata>
    <Secondary><Body><P1group><Title>Condition</Title><P1><Pnumber>2</Pnumber>
    <P1para><Text>Pay <Emphasis>only</Emphasis> when <Emphasis>both</Emphasis> apply.</Text>
    <P2>First</P2><Text>and</Text><P2>second</P2></P1para></P1></P1group></Body></Secondary>
    </Legislation>`;
  assert.match(bodyText(xml), /Condition 2 Pay only when both apply\. First and second/);
  assert.match(sourceLines(readSource(xml, endpoint), endpoint).join(" "), /2\/made Original text only/);
  assert.throws(() => readSource(xml, legislationUrl("uksi",2015,1833,"2","article")), /different provision/);
  assert.equal(legislationUrl("ukpga",2006,46,"283"), origin+"/ukpga/2006/46/section/283/data.xml");
});

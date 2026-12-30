import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("the public website and its primary assets exist", async () => {
    for (const file of [
        "public/index.html",
        "public/help.html",
        "public/dashboard.html",
        "public/babel.html",
        "public/global-nav.js",
        "public/seasonal.js",
        "public/site-effects.js"
    ]) {
        await access(new URL("../" + file, import.meta.url));
    }
});

test("Matador documentation is officially published and keeps accurate SDK attribution", async () => {
    const [page, pageScript, guide, sdk, setup, bixie, portalSetup, python, node] = await Promise.all([
        read("public/matador-docs.html"),
        read("public/matador-docs.js"),
        read("docs/MATADOR_DEVELOPERS.md"),
        read("docs/MATADOR_SDK_REFERENCE.md"),
        read("docs/MATADOR_SETUP.md"),
        read("docs/BIXIE_MATATOR.md"),
        read("docs/PORTAL_SETUP.md"),
        read("docs/examples/python-bot.py"),
        read("docs/examples/node-bot.mjs")
    ]);

    assert.match(page, /<html lang="en-GB"/);
    assert.match(page, /Official documentation/);
    assert.match(page, /Official Matador developer documentation/);
    assert.doesNotMatch(page, /Independent developer reference|not an official Matador publication/i);
    assert.match(pageScript, /MATADOR_DEVELOPERS\.md|guide:/);
    assert.match(pageScript, /MATADOR_SDK_REFERENCE\.md|sdk:/);

    for (const document of [guide, sdk, setup]) {
        assert.match(document, /official Matador/i);
        assert.match(document, /Theo/);
        assert.match(document, /XD thats Me :3/);
        assert.doesNotMatch(document, /not an official Matador publication/i);
    }

    assert.match(portalSetup, /michuucrac-max\/bixie-web/);
    assert.match(portalSetup, /controllers\/webPortal\.js/);
    assert.match(portalSetup, /BIXIE_WEB_HOME/);
    assert.match(portalSetup, /El antiguo comando `\/bixie-setup` está retirado/);
    assert.match(sdk, /not presented as an official Matador package/);
    assert.match(python, /Your vote was:/);
    assert.doesNotMatch(python, /Tu voto fue:/i);
    assert.doesNotMatch([guide, sdk, setup, python, node].join("\n"), /Bixie|michuucrac-max\/molly/i);
});

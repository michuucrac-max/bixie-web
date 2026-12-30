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

test("Matador docs and the separate Bixie Matator reference are published in English", async () => {
    const [page, pageScript, guide, sdk, setup, bixie, portalSetup, python, node, docsIndex] = await Promise.all([
        read("public/matador-docs.html"),
        read("public/matador-docs.js"),
        read("docs/MATADOR_DEVELOPERS.md"),
        read("docs/MATADOR_SDK_REFERENCE.md"),
        read("docs/MATADOR_SETUP.md"),
        read("docs/BIXIE_MATATOR.md"),
        read("docs/PORTAL_SETUP.md"),
        read("docs/examples/python-bot.py"),
        read("docs/examples/node-bot.mjs"),
        read("docs/README.md")
    ]);

    assert.ok(page.includes('<html lang="en-GB"'));
    assert.ok(page.includes("Official documentation"));
    assert.ok(page.includes("Official Matador developer documentation"));
    assert.ok(page.includes('data-doc="bixie"'));
    assert.ok(pageScript.includes('bixie: { title: "Bixie Matator"'));

    for (const document of [guide, sdk, setup]) {
        assert.match(document, /official Matador/i);
        assert.ok(document.includes("Theo"));
        assert.ok(document.includes("XD thats Me :3"));
        assert.doesNotMatch(document, /not an official Matador publication/i);
        assert.doesNotMatch(document, /Bixie|bixie|michuucrac-max\/molly/i);
    }

    assert.ok(bixie.includes("Bixie Matator: implementation and operations"));
    assert.ok(bixie.includes("b;ejecutar matator"));
    assert.ok(bixie.includes("b;reload matator"));
    assert.ok(bixie.includes("b;apagar matator"));
    assert.ok(bixie.includes("`/import`"));
    assert.ok(bixie.includes("127.0.0.1"));
    assert.ok(bixie.includes("ten minutes"));
    assert.ok(bixie.includes("role-create"));
    assert.ok(bixie.includes("8244240"));
    assert.doesNotMatch(bixie, /[áéíóúñ¿¡]/i);

    assert.ok(portalSetup.includes("michuucrac-max/bixie-web"));
    assert.ok(portalSetup.includes("controllers/webPortal.js"));
    assert.ok(portalSetup.includes("BIXIE_WEB_HOME"));
    assert.ok(portalSetup.includes("The legacy command `/bixie-setup` has been retired"));
    assert.ok(portalSetup.includes("MATATOR_HOME"));
    assert.doesNotMatch(portalSetup, /[áéíóúñ¿¡]/i);

    assert.match(sdk, /not presented as an official Matador package/);
    assert.match(python, /Your vote was:/);
    assert.doesNotMatch(python, /Tu voto fue:/i);
    assert.ok(docsIndex.includes("BIXIE_MATATOR.md"));
    assert.ok(docsIndex.includes("PORTAL_SETUP.md"));
    assert.doesNotMatch([guide, sdk, setup, python, node].join("\n"), /Bixie|michuucrac-max\/molly/i);
});

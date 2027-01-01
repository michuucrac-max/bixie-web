import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("the public website and its primary assets exist", async () => {
    for (const file of [
        "public/index.html",
        "public/projects.html",
        "public/legal.html",
        "public/terms.html",
        "public/privacy.html",
        "public/help.html",
        "public/dashboard.html",
        "public/babel.html",
        "public/global-nav.js",
        "public/help-navigation.js",
        "public/seasonal.js",
        "public/site-effects.js"
    ]) {
        await access(new URL("../" + file, import.meta.url));
    }
});

test("Matador docs and the separate Bixie Matator reference are published in English", async () => {
    const [page, pageScript, guide, sdk, setup, bixie, reference, examples, bridgeGuide, portalSetup, python, node, docsIndex, cssText, helpPage, helpNavigation] = await Promise.all([
        read("public/matador-docs.html"),
        read("public/matador-docs.js"),
        read("docs/MATADOR_DEVELOPERS.md"),
        read("docs/MATADOR_SDK_REFERENCE.md"),
        read("docs/MATADOR_SETUP.md"),
        read("docs/BIXIE_MATATOR.md"),
        read("docs/MATADOR_EXTERNAL_REFERENCE.md"),
        read("docs/MATADOR_EXAMPLES.md"),
        read("docs/MATADOR_BIXIE_BRIDGE.md"),
        read("docs/PORTAL_SETUP.md"),
        read("docs/examples/python-bot.py"),
        read("docs/examples/node-bot.mjs"),
        read("docs/README.md"),
        read("public/matador-docs.css"),
        read("public/help.html"),
        read("public/help-navigation.js")
    ]);

    assert.ok(page.includes('<html lang="en-GB"'));
    assert.ok(page.includes("Independent community reference"));
    assert.ok(page.includes("not official Matador documentation"));
    assert.ok(page.includes("not written, published, endorsed, operated or supported by Matador"));
    assert.ok(page.includes('data-doc="bixie"'));
    assert.ok(pageScript.includes('bixie: { title: "Bixie Matator"'));
    assert.ok(page.includes('data-doc="examples"'));
    assert.ok(pageScript.includes('examples: { title: "Command examples"'));
    assert.ok(page.includes('data-doc="bridge"'));
    assert.ok(page.includes('matador-docs.js?v=0.67.0'));
    assert.ok(page.includes('matador-docs.css?v=0.67.0'));
    assert.match(pageScript, /const target = heading\.id \? heading : heading\.closest\("\.doc-section"\)/);
    assert.match(pageScript, /button\.dataset\.tocTarget = targetId/);
    assert.match(pageScript, /function scrollToHeading/);
    assert.match(pageScript, /button\.addEventListener\("click"/);
    assert.match(pageScript, /scrollToHeading\(targetId/);
    assert.match(cssText, /doc-section\{scroll-margin-top:100px\}/);
    assert.ok(helpPage.includes('/help-navigation.js?v=0.67.0'));
    assert.match(helpNavigation, /navigateToSection/);
    assert.match(helpNavigation, /target\.scrollIntoView\(/);
    assert.match(helpNavigation, /history\.pushState/);
    assert.match(helpNavigation, /addEventListener\("popstate"/);
    assert.match(helpNavigation, /addEventListener\("click", event =>/);
    assert.match(helpPage, /href="#alcance"/);
    assert.match(helpPage, /id="alcance"/);
    assert.match(bridgeGuide, /Current 0\.4\.0 capabilities/);
    assert.match(bridgeGuide, /File and attachment transfer/);
    assert.match(bridgeGuide, /Recommended migration checklist/);
    assert.match(bridgeGuide, /Runtime feature matrix/);
    assert.ok(!page.includes("github.com") && !bridgeGuide.includes("github.com"), "Visible Matador documentation must not link to GitHub.");
    assert.ok(!pageScript.includes('href: "https://github.com/'), "The navigation script must not emit GitHub destinations.");
    assert.match(pageScript, /window\.addEventListener\("popstate"/);
    assert.match(pageScript, /scrollToContent/);
    assert.match(pageScript, /data-doc-anchor/);
    
    assert.ok(pageScript.includes('bridge: { title: "Bixie Bridge"'));
    assert.match(examples, /Meaning in Spanish/);
    assert.match(examples, /The Spanish translations below are explanations only/);
    assert.match(examples, /\/role-create name:Community Helper/);
    assert.match(examples, /confirm:true/);
    assert.match(examples, /ten minutes/);
    assert.match(examples, /running the same import again can create duplicates/i);
    assert.doesNotMatch(examples, /b;(?:ejecutar|reload|apagar) matator/i);
    assert.match(bridgeGuide, /standalone toolkit/i);
    assert.match(bridgeGuide, /BIXIE_BRIDGE_TARGET=matador/);
    assert.match(bridgeGuide, /MATADOR_BOT_TOKEN/);
    assert.match(bridgeGuide, /--apply/);
    assert.match(bridgeGuide, /early alpha/i);
    assert.match(bridgeGuide, /Minimal JavaScript event-router example/);
    assert.match(bridgeGuide, /Minimal Python event-router example/);
    assert.match(bridgeGuide, /Troubleshooting/);
    assert.match(bridgeGuide, /not affiliated with, sponsored, approved, endorsed or supported/i);

    for (const document of [guide, sdk, setup]) {
        assert.match(document, /not an official Matador publication/i);
        assert.ok(document.includes("Theo"));
        assert.ok(document.includes("XD thats Me :3"));
        assert.match(document, /community-maintained|independent/i);
        assert.doesNotMatch(document, /Bixie|bixie|michuucrac-max\/molly/i);
    }

    assert.ok(bixie.includes("Bixie Matator: implementation and operations"));
    assert.ok(bixie.includes("PyPI now lists `matador-chat 0.6.0`"));
    assert.match(bixie, /not made, published, approved, endorsed, operated or supported by Matador/i);
    assert.match(bixie, /member cannot confer official status/i);
    assert.match(reference, /OpenAPI specification/);
    assert.match(sdk, /INTERACTION/);
    assert.match(sdk, /app_id/);
    assert.match(sdk, /permissions/);
    assert.match(sdk, /interaction\.data/);
    assert.match(sdk, /POST \/interactions\/\{interaction_id\}\/\{token\}/);
    assert.match(sdk, /PATCH \/interactions\/\{interaction_id\}\/\{token\}/);
    assert.match(sdk, /DELETE \/interactions\/\{interaction_id\}\/\{token\}/);
    assert.match(sdk, /files.*ignored/i);
    assert.match(sdk, /every field in a form must be filled in/i);
    assert.match(sdk, /wait_for_interaction/);
    assert.match(sdk, /TimeoutError/);
    assert.match(sdk, /30 December 2026/);
    assert.match(sdk, /PyPI lists \*\*0\.6\.0\*\*/);
    assert.match(sdk, /Python 3\.11 or newer/);
    assert.match(sdk, /cache\.server_of/);
    assert.match(sdk, /cache\.family/);
    assert.match(sdk, /cache\.permissions/);
    assert.match(sdk, /cache\.allowed/);
    assert.match(sdk, /cache\.rank/);
    assert.match(sdk, /cache\.voice/);
    assert.match(sdk, /optional `before` parameter/i);
    assert.match(sdk, /VOICE_END/);
    assert.match(sdk, /do not evaluate channel permission overwrites/i);
    assert.match(sdk, /OAuthApp/);
    assert.match(sdk, /servers\.join/);
    assert.match(sdk, /openid/);
    assert.match(sdk, /does not verify its signature/i);
    assert.match(sdk, /single-use/);
    assert.match(sdk, /matador-chat\[voice\]/);
    assert.match(sdk, /FFmpeg/);
    assert.match(sdk, /cannot hear other participants yet/i);
    assert.match(reference, /130 shared by bots and users/);
    assert.match(reference, /4 OAuth-app and 3 webhook endpoints/);

    assert.match(sdk, /matador\.chat\/api\/v1/);
    assert.match(sdk, /wss:\/\/matador\.chat\/api\/v1\/gateway/);
    assert.match(sdk, /1,000 bot requests per 20 seconds/);
    assert.match(sdk, /only routes with a documented `Does` entry/);
    assert.match(sdk, /complete or official Matador contract/i);
    assert.match(reference, /0\.6\.0/);
    assert.match(reference, /31 December 2026/);
    assert.match(reference, /only routes with a `Does` description/);
    assert.match(reference, /generated by the library maintainer/i);
    assert.match(reference, /Bixie Matator.*0\.5\.0,<0\.6\.0/s);
    assert.match(setup, /python -m pip install matador-chat/);
    assert.match(setup, /BOT_TOKEN.*MATADOR_TOKEN/s);
    assert.match(guide, /Retry-After/);
    assert.match(guide, /wss:\/\/matador\.chat\/api\/v1\/gateway/);

    assert.ok(reference.includes("https://matador.bjarnos.dev/api/#/interactions"));
    assert.match(reference, /matador-chat>=0\.5\.0,<0\.6\.0/);
    assert.ok(guide.includes("https://matador.bjarnos.dev/api/#/interactions"));
    assert.match(reference, /unofficial|not an official/i);
    for (const url of [
        "https://pypi.org/project/matador-chat/",
        "https://matador.bjarnos.dev/",
        "https://matador.bjarnos.dev/api/",
        "https://matador.bjarnos.dev/api/openapi.json",
        "http://matador.chat/i/python"
    ]) assert.ok(reference.includes(url), `Missing external reference: ${url}`);
    assert.doesNotMatch(bixie, /b;(?:ejecutar|reload|apagar) matator/i);
    assert.match(bixie, /operator allow-list/i);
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
    assert.ok(docsIndex.includes("MATADOR_EXTERNAL_REFERENCE.md"));
    assert.ok(docsIndex.includes("MATADOR_EXAMPLES.md"));
    assert.ok(docsIndex.includes("MATADOR_BIXIE_BRIDGE.md"));
    assert.ok(docsIndex.includes("PORTAL_SETUP.md"));
    assert.doesNotMatch([guide, sdk, setup, python, node].join("\n"), /Bixie|michuucrac-max\/molly/i);
    assert.doesNotMatch([page, guide, sdk, setup].join("\n"), /Official Matador developer documentation|official Matador developer reference|official Matador setup guide/i);
    assert.ok(page.includes("data-doc=\"reference\""));
    assert.ok(pageScript.includes("reference: { title: \"External references\""));
    assert.ok(pageScript.includes("MATADOR_EXTERNAL_REFERENCE.md"));
    assert.ok(pageScript.includes("MATADOR_EXAMPLES.md"));
});


test("the public project directory and legal notices match repository licences", async () => {
    const [home, projects, legal, terms, privacy, docsIndex, webPackage] = await Promise.all([
        read("public/index.html"),
        read("public/projects.html"),
        read("public/legal.html"),
        read("public/terms.html"),
        read("public/privacy.html"),
        read("docs/PROJECTS_AND_LICENSING.md"),
        read("package.json")
    ]);
    const meta = JSON.parse(webPackage);

    assert.match(home, /href="\/dashboard"/);
    assert.match(home, /href="\/babel"/);
    assert.match(home, /href="\/matador"/);
    assert.match(home, /href="\/help"/);
    assert.match(home, /href="\/projects"/);
    assert.match(home, /href="\/donate"/);
    assert.match(home, /href="\/fanarts"/);
    assert.match(home, /href="\/privacy"/);
    assert.match(home, /href="\/terms"/);
    assert.doesNotMatch(home, /window\.location\.replace\("\/dashboard"\)|http-equiv="refresh"/);
    assert.doesNotMatch(home, /id="projects"/);
    for (const projectName of ["Bixie", "Bixie Web", "Bixie Matator", "Bixie Bridge", "Bixie Commands"]) {
        assert.ok(projects.includes(projectName), "Missing project card: " + projectName);
        assert.ok(legal.includes(projectName), "Missing legal project entry: " + projectName);
        assert.ok(docsIndex.includes(projectName), "Missing project licence record: " + projectName);
    }
    assert.ok(!projects.includes("github.com") && !legal.includes("github.com") && !docsIndex.includes("github.com"));
    assert.match(projects, /href="https:\/\/bixie-bridge\.go\.altare\.global"/);
    assert.match(projects, /href="\/matador\?doc=bridge"/);
    assert.match(projects, /No están afiliados ni respaldados por Discord o Matador/);
    assert.match(legal, /todos los derechos reservados/i);
    assert.match(legal, /MIT/i);
    assert.match(legal, /no constituye asesoramiento legal/i);
    assert.match(terms, /13\. Proyectos relacionados, licencias y marcas/);
    assert.match(terms, /tampoco está afiliado a Discord/i);
    assert.match(privacy, /10\. Proyectos relacionados y tratamiento independiente/);
    assert.ok(terms.includes("/legal"));
    assert.ok(privacy.includes("/legal"));
    assert.doesNotMatch(terms + privacy, /Radio Bixie/);
    assert.equal(meta.license, "UNLICENSED");
});

test("Matator Bridge and legal source files are indexed in the documentation manifest", async () => {
    const docsIndex = await read("docs/README.md");
    const guide = await read("docs/MATADOR_BIXIE_BRIDGE.md");
    const legal = await read("docs/PROJECTS_AND_LICENSING.md");
    assert.ok(docsIndex.includes("MATADOR_BIXIE_BRIDGE.md"));
    assert.ok(docsIndex.includes("PROJECTS_AND_LICENSING.md"));
    assert.match(guide, /Bixie Relay \(\/bridge\)/);
    assert.match(guide, /npm install \.\.\/bixie-bridge/);
    assert.match(guide, /python -m pip install "\.\.\/bixie-bridge\[matador\]"/);
    assert.match(legal, /MIT/);
    assert.match(legal, /All Rights Reserved/);
});


test("Bixie Matator operations documentation matches the live implementation", async () => {
    const [guide, packageToml, requirements, importer, importCommand, registry] = await Promise.all([
        read("docs/BIXIE_MATATOR.md"),
        read("bixie-matator-source/pyproject.toml"),
        read("bixie-matator-source/requirements.txt"),
        read("bixie-matator-source/src/bixie_matator/discord_import.py"),
        read("bixie-matator-source/src/bixie_matator/commands/imports.py"),
        read("bixie-matator-source/src/bixie_matator/commands/registry.py")
    ]);

    assert.match(packageToml, /matador-chat>=0\.5\.0,<0\.6\.0/);
    assert.match(requirements, /^matador-chat>=0\.5\.0,<0\.6\.0$/m);
    assert.match(guide, /matador-chat>=0\.5\.0,<0\.6\.0/);
    assert.doesNotMatch(guide, /matador-chat>=0\.1\.1,<0\.2\.0/);

    assert.match(importer, /Channel-specific permission overwrites are intentionally not imported/);
    assert.match(importer, /bot\.roles\.reorder/);
    assert.match(importer, /bot\.channels\.reorder/);
    assert.match(importer, /parent_id/);
    assert.match(guide, /any channel-specific permission overwrites/);
    assert.match(guide, /role-order operation/);
    assert.match(guide, /channel-order operation/);
    assert.doesNotMatch(guide, /Supported role-based channel overwrites/);
    assert.doesNotMatch(guide, /source `@everyone` channel overwrite/);

    assert.match(importCommand, /counts\[\x27categories\x27\]/);
    assert.match(importCommand, /counts\[\x27colours\x27\]/);
    assert.doesNotMatch(importCommand, /channel-permission entries/);
    assert.match(guide, /preview is private and reports the number of categories, channels, roles and role colours/);

    for (const moduleName of [
        "register_community_commands",
        "register_role_setup_commands",
        "register_role_schedule_commands",
        "register_ticket_commands",
        "register_economy_commands",
        "register_bridge_commands",
    ]) {
        assert.ok(registry.includes(moduleName), "Live Matator registry is missing " + moduleName);
    }
    for (const commandGroup of [
        "/community-setup",
        "/community-test",
        "/role-setup",
        "/role-schedule",
        "/counter-setup",
        "/counter-remove",
        "/bridge",
        "/import",
    ]) {
        assert.ok(guide.includes(commandGroup), "Matator guide is missing current command group " + commandGroup);
    }
});


test("Bixie Matator OAuth dashboard documentation matches the live Matator and Discord proxy", async () => {
    const [
        guide,
        externalReference,
        settings,
        environmentExample,
        dashboard,
        entryPoint,
        processManager,
        webPortal,
        matatorProxy,
        discordIndex
    ] = await Promise.all([
        read("docs/BIXIE_MATATOR.md"),
        read("docs/MATADOR_EXTERNAL_REFERENCE.md"),
        read("bixie-matator-source/src/bixie_matator/config.py"),
        read("bixie-matator-source/.env.example"),
        read("bixie-matator-source/src/bixie_matator/web_dashboard.py"),
        read("bixie-matator-source/src/bixie_matator/main.py"),
        read("bixie-discord-source/matatorProcessManager.js"),
        read("bixie-discord-source/controllers/webPortal.js"),
        read("bixie-discord-source/controllers/matatorWebProxy.js"),
        read("bixie-discord-source/index.js")
    ]);

    assert.match(settings, /MATATOR_DASHBOARD_URL/);
    assert.match(settings, /MATATOR_DASHBOARD_OAUTH_CLIENT_ID/);
    assert.match(settings, /MATATOR_DASHBOARD_OAUTH_CLIENT_SECRET/);
    assert.match(settings, /or app_id/);
    assert.match(settings, /dashboard_enabled/);
    assert.ok(environmentExample.includes("MATATOR_DASHBOARD_URL="));
    assert.ok(environmentExample.includes("https://bixiematator.go.altare.global"));
    assert.match(environmentExample, /MATATOR_DASHBOARD_OAUTH_CLIENT_SECRET/);
    assert.ok(environmentExample.includes("https://bixiematator.go.altare.global/auth/callback"));

    assert.match(entryPoint, /if not settings\.dashboard_enabled/);
    assert.match(entryPoint, /create_dashboard_app\(bot, settings\)/);
    assert.match(dashboard, /oauth\.start\("identify", "servers"\)/);
    assert.match(dashboard, /hmac\.compare_digest/);
    assert.match(dashboard, /dashboard_sessions/);
    assert.match(dashboard, /app\.router\.add_get\("\/auth\/callback"/);
    assert.match(dashboard, /app\.router\.add_post\("\/api\/logout"/);

    assert.match(processManager, /MATATOR_DASHBOARD_HOST: "127\.0\.0\.1"/);
    assert.match(processManager, /MATATOR_DASHBOARD_PORT: String\(process\.env\.MATATOR_DASHBOARD_PORT \|\| "10001"\)/);
    assert.match(processManager, /MATATOR_DASHBOARD_URL:[\s\S]*bixiematator\.go\.altare\.global/);
    assert.match(webPortal, /MATATOR_DASHBOARD_PROXY_PORT = 10001/);
    assert.match(webPortal, /app\.use\("\/matator", proxyMatatorDashboard\)/);
    assert.match(webPortal, /headers\["x-forwarded-prefix"\] = "\/matator"/);

    assert.match(guide, /web dashboard/i);
    assert.match(guide, /https:\/\/bixiematator\.go\.altare\.global\/auth\/callback/);
    assert.match(guide, /MATATOR_DASHBOARD_URL=https:\/\/bixiematator\.go\.altare\.global/);
    assert.match(matatorProxy, /DEFAULT_PUBLIC_HOST = "bixiematator\.go\.altare\.global"/);
    assert.match(matatorProxy, /createMatatorWebProxy/);
    assert.match(discordIndex, /mountMatatorWebProxy\(app\)/);
    assert.match(guide, /MATATOR_DASHBOARD_OAUTH_CLIENT_ID/);
    assert.match(guide, /MATATOR_DASHBOARD_OAUTH_CLIENT_SECRET/);
    assert.match(externalReference, /OAuth is implemented by Bixie Matator/);
    assert.doesNotMatch(externalReference, /Bixie Matator does not currently implement this flow/);
});


test("retired Bixie Servers and Bixie Bots directories are no longer published or linked", async () => {
    for (const page of ["public/servers.html", "public/bots.html"]) {
        await assert.rejects(access(new URL("../" + page, import.meta.url)));
    }

    const [navigation, dashboard, helpPage, sitemap, portalSetup, fanarts, privacy, terms, discordPortal, baseCommands, serverCommands, communityCommands] = await Promise.all([
        read("public/global-nav.js"),
        read("public/dashboard.html"),
        read("public/help.html"),
        read("public/sitemap.xml"),
        read("docs/PORTAL_SETUP.md"),
        read("public/fanarts.html"),
        read("public/privacy.html"),
        read("public/terms.html"),
        read("bixie-discord-source/controllers/webPortal.js"),
        read("bixie-discord-source/commands/base-commands.json"),
        read("bixie-discord-source/commands/sections/server.json"),
        read("bixie-discord-source/commands/sections/community.json")
    ]);

    assert.doesNotMatch(navigation, /href=["']\/(?:servers|bots)(?:\/|["'])/i);
    assert.doesNotMatch(navigation, /Server directory|Bot directory/i);
    assert.doesNotMatch(dashboard, /Bixie Servers|Bixie Bots|register-server|bump-register-button/i);
    assert.doesNotMatch(helpPage, /Bixie Servers|Bixie Bots|<code>\/register<\/code>|<code>\/bump<\/code>/i);
    assert.doesNotMatch(sitemap, /https:\/\/bixie\.go\.altare\.global\/(?:servers|bots)(?:<|\/)/i);
    assert.doesNotMatch(portalSetup, /Bixie Servers|Bixie Bots|public Bixie Servers|\/servers\b/i);
    assert.doesNotMatch(fanarts, /Bixie Servers|Bixie Bots|href=["']\/servers/i);
    assert.doesNotMatch(privacy, /Bixie Servers|Bixie Bots/i);
    assert.doesNotMatch(terms, /Bixie Servers|Bixie Bots|href=["']\/servers/i);

    assert.match(discordPortal, /"\/servers", "\/bots"/);
    assert.match(discordPortal, /requestPath\.startsWith\("\/servers\/"\)/);
    assert.match(discordPortal, /requestPath\.startsWith\("\/bots\/"\)/);

    const baseNames = new Set(JSON.parse(baseCommands).map(command => command.name));
    assert.equal(baseNames.has("register"), false);
    assert.equal(baseNames.has("bump"), false);
    const serverNames = JSON.parse(serverCommands).commands.standalone;
    const communityNames = JSON.parse(communityCommands).commands.standalone;
    assert.equal(serverNames.includes("register"), false);
    assert.equal(serverNames.includes("bump"), false);
    assert.equal(communityNames.includes("register"), false);
    assert.equal(communityNames.includes("bump"), false);
});


test("dashboard login diagnostics tolerate missing optional DOM targets", async () => {
    const dashboard = await read("public/dashboard.html");
    assert.match(dashboard, /function msg\(id,text,error=false\)\{const node=\$\(id\);if\(!node\)\{console\.warn/);
    assert.match(dashboard, /function show\(view\)\{\$\("server-picker"\)\?\.classList/);
    assert.match(dashboard, /\[BIXIE\]\[DASHBOARD\]\[BOOT\]/);
});

test("Spanish public copy uses correct spelling and neutral wording", async () => {
    const [dashboard, helpPage, navigation, donate, verify, apply, profile] = await Promise.all([
        read("public/dashboard.html"),
        read("public/help.html"),
        read("public/global-nav.js"),
        read("public/donate.html"),
        read("public/verify.html"),
        read("public/apply.html"),
        read("public/profile.html")
    ]);

    const visibleCopy = [dashboard, helpPage, navigation, donate, verify, apply, profile].join("\n");
    assert.doesNotMatch(visibleCopy, /\b(?:permieres|acceeres|eeres|suceeres|recureres|ueres|avieres)\b/i);
    assert.doesNotMatch(dashboard, /Acompañá|Diseñá|Recibí|Personalizá|Editá/);
    assert.doesNotMatch(verify, /Seguí las señales/);
    assert.doesNotMatch(apply, /¿Cómo te llamás\?/);
    assert.doesNotMatch(navigation, /Main navigation|Could not sign out|Sign-out error|Documentation|Sign in with Discord|Privacy policy|My profile/);
    assert.doesNotMatch(donate, /href=["']\/servers["']/i);
});

# Bixie projects, ownership notices and licences

**Last reviewed: 30 December 2026.** This page records the repository boundaries and licence notices used by the Bixie project. It is a project-information page, not legal advice or a claim that every jurisdiction-specific requirement has been completed.

## Project directory

| Project | Purpose | Repository | Licence / rights notice |
| --- | --- | --- | --- |
| Bixie | Discord bot, community features, runtime and server dashboard controllers | [michuucrac-max/bixie](https://github.com/michuucrac-max/bixie) | MIT. See the repository LICENSE file. |
| Bixie Web | Public website, static assets, public documentation and page styling | [michuucrac-max/bixie-web](https://github.com/michuucrac-max/bixie-web) | All rights reserved, unless an individual file says otherwise. |
| Bixie Matator | Independent Matador-side bot, commands and runtime | [michuucrac-max/bixie-matator](https://github.com/michuucrac-max/bixie-matator) | All rights reserved, unless an individual file says otherwise. |
| Bixie Bridge | Open-source bot portability and API compatibility toolkit | [michuucrac-max/bixie-bridge](https://github.com/michuucrac-max/bixie-bridge) | MIT. Preserve the licence and contributor notices. |
| Bixie Commands | Independent Discord command catalogue and worker | [michuucrac-max/bixie-cmds](https://github.com/michuucrac-max/bixie-cmds) | All rights reserved, unless an individual file says otherwise. |

## Repository boundaries

These projects are related but are not one interchangeable application. Bixie owns the Discord bot runtime. Bixie Web owns the browser-facing website and documentation content and is served through the existing Bixie application. Bixie Matator owns its separate Matador runtime and command registry. Bixie Commands owns the separate Discord command catalogue worker. Bixie Bridge is a reusable toolkit that developers install and run in their own bot projects.

The Matator command /bridge is Bixie Relay: a channel-to-channel message relay. It is not the standalone Bixie Bridge migration toolkit. The two have separate responsibilities and documentation.

## Copyright and reuse

- A repository's LICENSE file is the primary notice for the files it covers. Check any file-specific notice and third-party attribution before reuse.
- The MIT-licensed Bixie and Bixie Bridge repositories may be reused under the conditions in their MIT licence files. Keep the copyright and permission notices with copies or substantial portions.
- Bixie Web, Bixie Matator and Bixie Commands have an All Rights Reserved notice. Public repository visibility is not a general permission to copy, modify, redistribute, sublicense or sell those repositories.
- A dependency's licence does not automatically license Bixie source code, and a Bixie licence does not replace a dependency's own licence.
- Images, emojis, fonts, audio, trademarks and other assets may have their own owners and terms. Do not assume an asset is covered by the repository's software licence.
- Contributors should submit only code, text and assets they have the right to contribute. Existing attribution must not be removed or presented as proof of endorsement.

## Credits and third-party names

Bixie Bridge retains the attribution **credits to nachikiu and ellie** in its [CREDITS.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/CREDITS.md). Its own notice explains that attribution is not a hidden runtime dependency.

The Matador documentation retains credits in the relevant source documents: Theo shared the original SDK reference; **XD thats Me :3** contributed the app-checked permission table, Python command examples and STAFF / SAFE permission-policy masks. These credits identify those contributions; they do not imply employment, partnership or platform endorsement.

Discord and Matador are names and marks of their respective owners. Bixie, Bixie Matator and Bixie Bridge are independent community projects and are not affiliated with, sponsored by, approved, endorsed or supported by Discord or Matador. References to those platforms identify compatibility or integration targets only.

## Service terms and privacy

The website's [Terms and Conditions](/terms) and [Privacy and Cookies Policy](/privacy) apply to the hosted Bixie website and features described on those pages. They do not automatically turn every independently installed library or self-hosted repository into a hosted Bixie service. When you run software in your own environment, review that project's documentation, your configuration, the platform provider's policies and the data flows of your own integration.

Bixie Matator communicates with Matador through its platform API and the separately maintained third-party matador-chat SDK. Bixie Bridge is a developer toolkit; it is installed and operated within the developer's environment. Data processed by a self-hosted integration depends on the code, destination driver, credentials and host configuration chosen by that operator.

## Legal completeness note

These repository notices clarify project boundaries, copyright reservations and software licences; they do not by themselves establish a legal entity or prove compliance with every law. Before relying on the website for commercial use, donations, or services offered to the public, the operator should review the policies with qualified local counsel and publish the legally responsible person's or entity's name, contact method, service address where required, jurisdiction, complaint/takedown procedure and any required consumer or data-protection disclosures.

For technical reports, use the relevant repository's issue tracker. Do not include passwords, access tokens, private invitations, personal documents or other secrets in a public issue.
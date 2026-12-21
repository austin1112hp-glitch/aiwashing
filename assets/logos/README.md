# Company identification assets

These local marks identify the named companies in an academic research context. They do not imply endorsement, affiliation or wrongdoing. Trademark rights remain with their owners. Logos are not evidence about a company's AI practices.

| Local asset | Source and attribution | Source's copyright label |
| --- | --- | --- |
| apple.svg | [Apple logo black, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Apple_logo_black.svg); original design by Rob Janoff for Apple | Public domain notice on source; trademark restrictions remain |
| microsoft.svg | [Microsoft icon, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Microsoft_icon.svg); Microsoft, vector by Ariesk47 and subsequent contributors. Local file uses the four-square geometry with a light background. | Public domain / simple geometry; trademark restrictions remain |
| midea.svg | [Midea logo, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Midea.svg); Midea Group, uploaded 2013 | Public domain / simple geometry; trademark restrictions remain |

Retrieved November 28, 2026. These identify brands; no claim is made that every asset is the latest brand-guideline version.

The directory also references [Financial Modeling Prep symbol images](https://site.financialmodelingprep.com/developer/docs/company-image-api) at https://images.financialmodelingprep.com/symbol/{symbol}.png. [Checked symbols and SHA-256 hashes](checked.csv) record the December 20 check. Run scripts/check-marks.ps1 with a fresh temporary cache, then scripts/build-marks.ps1. These scripts match roster symbols, decode PNGs, sample contrast and reject duplicates. This checks the provider mapping and image availability at collection time. It cannot authenticate artwork, detect every stale ticker or guarantee future availability.

We retain the three local assets above. Additional images load directly from FMP on demand because redistribution rights were not established. The provider can see the requested symbol and IP address. No referrer is sent. Offline or failed images leave initials. Case links use explicit issuer IDs, including parent companies for product cases. All marks belong to their respective owners.

## December 20 load check

[Fresh remote image checks](load-check.csv) record successful decoding, minimum size, color diversity and unique SHA-256 per mapped symbol. This checks image availability, not brand identity. See [the verification script](../../scripts/verify-marks.ps1). The six additional alternate symbols below were checked against issuer records and visually inspected from the same Financial Modeling Prep endpoint. The images stay remote. The original initials remain the fallback.

- [TSXTHO0001 · TRI](https://investors.thomsonreuters.com/shareholder-services/investor-faqs)
- [TSXOPE0001 · OTEX](https://investors.opentext.com/investor-resources/default.aspx)
- [TSXCAN0192 · GOOS](https://investor.canadagoose.com/resources/investor-faqs/default.aspx)
- [TSXBAL0003 · BLDP](https://www.ballard.com/investor-hub/)
- [TSXWAS0004 · WCN](https://investors.wasteconnections.com/overview/default.aspx)
- [TSXCAN0041 · CTC-A.TO](https://corp.canadiantire.ca/English/investors/investor-resources/faqs/default.aspx/1000/)

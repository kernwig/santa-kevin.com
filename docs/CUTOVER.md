# Cutover: santa-kevin.com to GitHub Pages and Purelymail

Decisions (2026-12-26):

- **Website** moves to GitHub Pages (`kernwig/santa-kevin.com`, `main`, `/`).
- **Email** moves to Purelymail.
- **DNS** stays at MidPhase (`ns1` to `ns4.stackdns.com`). Do not change nameservers.
- Nothing needs to be kept from the old WordPress site.

The website and email moves are independent and can be done in either order.

## Original DNS (for rollback)

Screenshots are in `docs/dns-*.png` (local only, git-ignored). All TTLs were 3600.

| Name | Type | Original value |
|---|---|---|
| `@` | A | `185.146.167.198` |
| `www` | CNAME | `santa-kevin.com` |
| `@` | MX | `0 mx.stackmail.com` |
| `@` | TXT | `v=spf1 include:spf.stackmail.com a mx -all` |
| `_dmarc` | TXT | `v=DMARC1;p=none;sp=none;adkim=r;aspf=r;pct=100;rf=afrf;ri=86400` |
| `default._domainkey`, `key1._domainkey` | TXT | old DKIM keys; full values are cut off in the screenshot |
| `mail`, `autoconfig`, `autodiscover` | A | `185.146.167.198` |
| `_autodiscover._tcp` | SRV | `0 0 443 cpanelemaildiscovery.cpanel.net` |
| `ftp` | CNAME | `ftp.us.stackcp.com` |
| `webdisk` | A | `174.127.106.115` |
| `localhost` | A | `127.0.0.1` |

## A. Website

1. Wait until GitHub (account Settings, Pages) shows `santa-kevin.com` as verified. Keep its TXT record permanently.
2. Push `main`. The `CNAME` file makes the `kernwig.github.io` URL redirect to the domain, so do step 3 right away.
3. In MidPhase DNS:
   - Delete the `@` A record `185.146.167.198`.
   - Add four `@` A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Optional, for IPv6, add four `@` AAAA records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
   - Change the `www` CNAME to `kernwig.github.io`.
4. In the repo's Settings, Pages: wait for the DNS check to pass and the certificate to be issued, then make sure **Enforce HTTPS** is ticked. Until then visitors may see certificate warnings.
5. Verify:
   - `https://santa-kevin.com/` shows the new site with a valid certificate.
   - `http://` and `www` both redirect to `https://santa-kevin.com/`.
   - `/wp/` and `/wp/blog/` end up at the home page.
   - Both GigSalad widgets load.

Rollback: restore the original `@` A and `www` records.

## B. Email

Status 2026-12-26: the DNS in step 2 is live on the MidPhase nameservers (MX, SPF, DKIM, DMARC). Other resolvers may use the old MX for about an hour after the change.

Use the values on Purelymail's Add New Domain page (https://purelymail.com/manage/domains) if they differ from these, which come from https://purelymail.com/docs/domainDocs.

1. In Purelymail, add the domain and create the `santa@santa-kevin.com` user **before** changing MX. Mail to an address that does not exist there can bounce.
2. In MidPhase DNS:

   | Name | Type | Value |
   |---|---|---|
   | `@` | TXT | ownership code from the Purelymail page |
   | `@` | MX | `mailserver.purelymail.com`, as the only MX record |
   | `@` | TXT | `v=spf1 include:_spf.purelymail.com ~all`, **replacing** the old SPF (only one SPF record is allowed) |
   | `purelymail1._domainkey` | CNAME | `key1.dkimroot.purelymail.com` |
   | `purelymail2._domainkey` | CNAME | `key2.dkimroot.purelymail.com` |
   | `purelymail3._domainkey` | CNAME | `key3.dkimroot.purelymail.com` |
   | `_dmarc` | CNAME | `dmarcroot.purelymail.com`, after deleting the old `_dmarc` TXT |

3. Copy old mail with https://purelymail.com/manage/portMail (IMAP import). Run it again a day or so after the MX change to pick up late arrivals; it skips duplicates.
4. Update mail apps. Username is the full address.
   - IMAP: `imap.purelymail.com`, port 993, SSL/TLS
   - SMTP: `smtp.purelymail.com`, port 465, SSL/TLS
5. Send and receive a test with an outside account. In the received copy's headers, check that SPF, DKIM and DMARC all pass.
6. Once mail works, delete any old mail records that remain: `default._domainkey`, `key1._domainkey`. Keep `autoconfig` and `_autodiscover._tcp`, which now point to Purelymail.

## C. Afterward

1. Delete `ftp`, `webdisk` and `localhost` from DNS; they only served the old hosting.
2. Before cancelling MidPhase hosting, confirm that old mail is copied and that DNS and the domain registration continue without the hosting plan.
3. Add the site to Google Search Console and submit `https://santa-kevin.com/sitemap.xml`.
4. Update `/wp/` links on GigSalad, Google Business Profile, social profiles and Santa directories.

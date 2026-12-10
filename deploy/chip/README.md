# Running the gallery on a C.H.I.P. / PocketCHIP

Notes from deploying this application on a Next Thing Co. CHIP (Allwinner R8,
ARMv7, 512 MB RAM) running Debian 10 from
[ddtdanilo/pocketchip-debian](https://github.com/ddtdanilo/pocketchip-debian).

The board cannot build the application (not enough memory), so it is built on
another computer and only the result is copied over.

## What is on the board

| Path | Content |
| --- | --- |
| `/opt/node` | Node 22 (official `linux-armv7l` build) |
| `/opt/node/lib/compat/libstdc++.so.6` | C++ runtime from Debian's gcc 9.1.0-1; Node needs `GLIBCXX_3.4.26`, Debian 10 stops at 3.4.25 |
| `/opt/design-gallery/app` | `.next/standalone` plus `.next/static` |
| `/var/lib/design-gallery/gallery.db` | the database |
| `/etc/design-gallery.env` | `JWT_SECRET`, `ADMIN_PASSWORD`, port and database path (root only) |
| `/etc/systemd/system/design-gallery.service` | starts the gallery at boot |
| `/etc/systemd/system/tailscaled.service` | Tailscale in user-space mode (the 4.4 kernel lacks netfilter support) |

Debian 10 also needs the `libatomic1` package.

## Why there is a better-sqlite3 shim

The prebuilt `better-sqlite3` module for ARM needs glibc 2.29 and Debian 10 has
2.28. Instead of compiling it on the board, `node_modules/better-sqlite3` is
replaced in the bundle by `better-sqlite3-shim/`, which maps the few calls this
application makes (`prepare`, `exec`, `pragma`) onto `node:sqlite`, built into Node 22.

## Building the bundle

```sh
npm ci && npm run build
mkdir -p bundle/app && cp -R .next/standalone/. bundle/app/ && cp -R .next/static bundle/app/.next/static
cd bundle/app/node_modules && rm -rf better-sqlite3 bindings file-uri-to-path @img sharp typescript
cp -R ../../../deploy/chip/better-sqlite3-shim better-sqlite3
```

Copy `bundle/app` to `/opt/design-gallery/app` on the board and restart the service.

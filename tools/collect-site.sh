#!/bin/sh
# Collects the finished website into _site/, ready for a web host.
# Only the website itself goes in: never tools/ or other working files.
#
#   sh tools/collect-site.sh
#
# SITE_URL is the address the site will live at, for example https://visra.pages.dev
# When it is set, search engines and link previews are given that address.
set -eu
old="https://visracapitalaiteam-creator.github.io/visracapitaladvance/"

rm -rf _site
mkdir _site
cp -r ./*.html ./*.css ./*.js ./*.txt ./*.xml ./*.webmanifest _headers assets _site/
cp tools/host/404.html _site/404.html

if [ -n "${SITE_URL:-}" ]; then
  new="${SITE_URL%/}/"
  case "$new" in
    https://*[!A-Za-z0-9./:-]*|https:///*) echo "SITE_URL is not a plain web address: $SITE_URL" >&2; exit 1 ;;
    https://*) ;;
    *) echo "SITE_URL must start with https://" >&2; exit 1 ;;
  esac
  for f in _site/*.html _site/*.xml _site/robots.txt _site/assets/*.vcf; do
    # new address, and without ".html", which this kind of host leaves off
    sed -e "s#${old}\([a-z-]*\)\.html#${new}\1#g" -e "s#${old}#${new}#g" "$f" > _site/.tmp
    mv _site/.tmp "$f"
  done
  echo "Address set to $new"
fi
echo "Ready in _site: $(find _site -type f | wc -l | tr -d ' ') files"

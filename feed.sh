#!/bin/sh

FEED_URL="https://fullband7.github.io/openwrt-theme-foxhound/feed"
FEED_NAME="foxhound"

APK_KEY_URL="$FEED_URL/keys/foxhound.pem"
OPKG_KEY_URL="$FEED_URL/keys/foxhound.pub"
APK_INDEX_URL="$FEED_URL/apk/packages.adb"
OPKG_DIR_URL="$FEED_URL/opkg"

say() {
	printf '\033[%sm%s\033[0m\n' "$1" "$2"
}

fail() {
	say "1;31" "Error: $1" >&2
	exit 1
}

fetch_key() {
	wget -qO "$2" "$1" && [ -s "$2" ] || fail "Cannot download the public key: $1"
}

remove_feed() {
	sed -i "\|$FEED_URL/|d" "$1"
}

set_feed() {
	mkdir -p "${1%/*}" && touch "$1" || fail "Cannot write $1."
	remove_feed "$1"
	[ -z "$(tail -c 1 "$1")" ] || echo >> "$1"
	printf '%s\n' "$2" >> "$1" || fail "Cannot write $1."
}

[ "$(id -u)" = "0" ] || fail "This script must be run as root."

TMP_DIR=$(mktemp -d /tmp/foxhound-feed.XXXXXX) || fail "Cannot create a temporary directory."
trap 'rm -rf "$TMP_DIR"' EXIT
trap 'exit 1' INT TERM HUP

PACKAGES=""

say "38;2;38;147;255" "Adding FoxHound Theme Feed..."

if command -v apk >/dev/null 2>&1; then
	LIST="/etc/apk/repositories.d/customfeeds.list"

	fetch_key "$APK_KEY_URL" "$TMP_DIR/key"
	grep -q "BEGIN PUBLIC KEY" "$TMP_DIR/key" || fail "Invalid public key."
	mkdir -p /etc/apk/keys &&
		cp "$TMP_DIR/key" /etc/apk/keys/foxhound.pem &&
		chmod 0644 /etc/apk/keys/foxhound.pem || fail "Cannot install the public key."

	set_feed "$LIST" "$APK_INDEX_URL"

	OUTPUT=$(apk update 2>&1)
	if printf '%s\n' "$OUTPUT" | grep -E "WARNING|ERROR" | grep -qF "$FEED_URL/"; then
		remove_feed "$LIST"
		printf '%s\n' "$OUTPUT" >&2
		fail "Cannot load the feed."
	fi

	wget -qO "$TMP_DIR/index" "$APK_INDEX_URL" &&
		PACKAGES=$(apk adbdump "$TMP_DIR/index" 2>/dev/null | sed -n 's/^  - name: //p')
	if [ -f /etc/apk/world ]; then
		for name in $PACKAGES; do
			sed -i "s/^$name><.*/$name/" /etc/apk/world
		done
	fi
	INSTALL="apk add"
elif command -v opkg >/dev/null 2>&1; then
	LIST="/etc/opkg/customfeeds.conf"

	fetch_key "$OPKG_KEY_URL" "$TMP_DIR/key"
	grep -q "^untrusted comment:" "$TMP_DIR/key" || fail "Invalid public key."
	opkg-key add "$TMP_DIR/key" || fail "Cannot install the public key."

	set_feed "$LIST" "src/gz $FEED_NAME $OPKG_DIR_URL"

	rm -f "/var/opkg-lists/$FEED_NAME" "/var/opkg-lists/$FEED_NAME.sig"
	OUTPUT=$(opkg update 2>&1)
	if [ ! -s "/var/opkg-lists/$FEED_NAME" ]; then
		remove_feed "$LIST"
		printf '%s\n' "$OUTPUT" >&2
		fail "Cannot load the feed."
	fi

	PACKAGES=$({ gzip -dc "/var/opkg-lists/$FEED_NAME" 2>/dev/null || cat "/var/opkg-lists/$FEED_NAME"; } | sed -n 's/^Package: //p')
	INSTALL="opkg install"
else
	fail "Neither apk nor opkg found."
fi

say "1;32" "FoxHound Theme Feed Added"

for name in $PACKAGES; do
	printf '  %s %s\n' "$INSTALL" "$name"
done

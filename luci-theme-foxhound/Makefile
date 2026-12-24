include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Theme
LUCI_DESCRIPTION:=FoxHound is a dashboard-focused theme for the LuCI web interface.
LUCI_DEPENDS:=+luci-base +rpcd-mod-ucode +ucode-mod-fs +ucode-mod-uci +ucode-mod-ubus +ucode-mod-uloop

PKG_VERSION:=2.6.7
PKG_RELEASE:=10

PKG_MAINTAINER:=FoxHound Theme
PKG_LICENSE:=Apache-2.0

CONFIG_LUCI_CSSTIDY:=

define Package/luci-theme-foxhound/conffiles
/etc/config/foxhound
endef

define Package/luci-theme-foxhound/postinst
#!/bin/sh
FH_ROOT="$${IPKG_INSTROOT:-$${APK_INSTROOT}}"
FH_CONF="$$FH_ROOT/etc/config/foxhound"
FH_DEFAULT="$$FH_ROOT/usr/share/foxhound/fh-default"

[ -f "$$FH_ROOT/usr/share/rpcd/ucode/foxhound.uc" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/ucode/foxhound.uc"
[ -f "$$FH_ROOT/usr/share/rpcd/acl.d/luci-theme-foxhound.json" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/acl.d/luci-theme-foxhound.json"

if [ "$${PKG_UPGRADE}" != "1" ] && [ ! -e "$$FH_CONF" ] && [ ! -L "$$FH_CONF" ] && [ -f "$$FH_DEFAULT" ]; then
	FH_TMP=$$(mktemp "$$FH_ROOT/etc/config/.foxhound.XXXXXX") && {
		cp "$$FH_DEFAULT" "$$FH_TMP" && chmod 0644 "$$FH_TMP" && ln "$$FH_TMP" "$$FH_CONF"
		rm -f "$$FH_TMP"
	}
fi

[ -n "$${IPKG_INSTROOT}" ] || [ -n "$${APK_INSTROOT}" ] && exit 0

uci set luci.main.mediaurlbase=/luci-static/foxhound
uci commit luci

chmod 0755 /etc/uci-defaults/30_luci-theme-foxhound 2>/dev/null

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

define Package/luci-theme-foxhound/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || [ -n "$${APK_INSTROOT}" ] && exit 0

case "$$1" in
	upgrade|failed-upgrade|abort-upgrade|abort-install) exit 0 ;;
esac
[ "$${PKG_UPGRADE}" = "1" ] && exit 0

CURRENT_THEME=$$(uci -q get luci.main.mediaurlbase)

[ "$$CURRENT_THEME" = "/luci-static/foxhound" ] && {
	uci set luci.main.mediaurlbase=/luci-static/bootstrap
	uci commit luci
}

uci -q delete foxhound.settings
uci -q commit foxhound
[ -z "$$(uci -q show foxhound 2>/dev/null)" ] && rm -f /etc/config/foxhound

rm -rf /www/luci-static/foxhound
rm -rf /tmp/foxhound
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

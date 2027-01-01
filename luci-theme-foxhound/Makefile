include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Theme
LUCI_DESCRIPTION:=FoxHound is a dashboard-focused theme for the LuCI web interface.
LUCI_DEPENDS:=+luci-base +ucode-mod-fs +ucode-mod-uci

PKG_VERSION:=2.7.0
PKG_RELEASE:=11

PKG_MAINTAINER:=FoxHound Theme
PKG_LICENSE:=Apache-2.0

CONFIG_LUCI_CSSTIDY:=

define Package/luci-theme-foxhound/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || [ -n "$${APK_INSTROOT}" ] && exit 0

uci set luci.main.mediaurlbase=/luci-static/foxhound
uci commit luci

chmod 0755 /etc/uci-defaults/30_luci-theme-foxhound 2>/dev/null

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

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
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

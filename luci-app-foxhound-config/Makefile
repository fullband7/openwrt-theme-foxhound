include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Theme Settings
LUCI_DESCRIPTION:=LuCI settings page for the FoxHound theme.
LUCI_DEPENDS:=+luci-theme-foxhound +luci-base +rpcd-mod-ucode +ucode-mod-fs +ucode-mod-uci
LUCI_EXTRA_DEPENDS:=luci-theme-foxhound (>=2.7.0-r11)
LUCI_PKGARCH:=all

PKG_VERSION:=2.7.0
PKG_RELEASE:=11

PKG_MAINTAINER:=FoxHound Theme
PKG_LICENSE:=Apache-2.0

CONFIG_LUCI_JSMIN:=
CONFIG_LUCI_CSSTIDY:=

define Package/luci-app-foxhound-config/conffiles
/etc/config/foxhound
endef

define Package/luci-app-foxhound-config/postinst
#!/bin/sh
FH_ROOT="$${IPKG_INSTROOT:-$${APK_INSTROOT}}"

[ -f "$$FH_ROOT/usr/share/rpcd/ucode/foxhound_config.uc" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/ucode/foxhound_config.uc"
[ -f "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-config.json" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-config.json"

FH_CONF="$$FH_ROOT/etc/config/foxhound"
FH_DEFAULT="$$FH_ROOT/usr/share/foxhound-config/fh-default"

if [ ! -e "$$FH_CONF" ] && [ ! -L "$$FH_CONF" ] && [ -f "$$FH_DEFAULT" ]; then
	FH_TMP=$$(mktemp "$$FH_ROOT/etc/config/.foxhound.XXXXXX") && {
		cp "$$FH_DEFAULT" "$$FH_TMP" && chmod 0644 "$$FH_TMP" && ln "$$FH_TMP" "$$FH_CONF"
		rm -f "$$FH_TMP"
	}
fi

[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

define Package/luci-app-foxhound-config/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

case "$$1" in
	upgrade|failed-upgrade|abort-upgrade|abort-install) exit 0 ;;
esac
[ "$${PKG_UPGRADE}" = "1" ] && exit 0

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

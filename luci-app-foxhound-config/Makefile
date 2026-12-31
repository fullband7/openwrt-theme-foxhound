include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Theme Settings
LUCI_DESCRIPTION:=LuCI settings page for the FoxHound theme.
LUCI_DEPENDS:=+luci-theme-foxhound +luci-base +rpcd-mod-ucode +ucode-mod-fs +ucode-mod-uci
LUCI_PKGARCH:=all

PKG_VERSION:=2.6.9
PKG_RELEASE:=10

PKG_MAINTAINER:=FoxHound Theme
PKG_LICENSE:=Apache-2.0

CONFIG_LUCI_JSMIN:=
CONFIG_LUCI_CSSTIDY:=

define Package/luci-app-foxhound-config/postinst
#!/bin/sh
FH_ROOT="$${IPKG_INSTROOT:-$${APK_INSTROOT}}"

[ -f "$$FH_ROOT/usr/share/rpcd/ucode/foxhound-config.uc" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/ucode/foxhound-config.uc"
[ -f "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-config.json" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-config.json"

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

include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Dashboard
LUCI_DESCRIPTION:=Dashboard plugin for the FoxHound LuCI theme.
LUCI_DEPENDS:=+luci-theme-foxhound +luci-base +rpcd-mod-ucode +rpcd-mod-iwinfo +ucode-mod-fs +ucode-mod-uci +ucode-mod-ubus +ucode-mod-uloop +uclient-fetch
LUCI_EXTRA_DEPENDS:=luci-theme-foxhound (>=2.7.0-r11)
LUCI_PKGARCH:=all

PKG_VERSION:=1.4.2
PKG_RELEASE:=11

PKG_MAINTAINER:=FoxHound Theme
PKG_LICENSE:=Apache-2.0

CONFIG_LUCI_JSMIN:=
CONFIG_LUCI_CSSTIDY:=

define Package/luci-app-foxhound-dashboard/conffiles
/etc/config/fh_dashboard
endef

define Package/luci-app-foxhound-dashboard/postinst
#!/bin/sh
FH_ROOT="$${IPKG_INSTROOT:-$${APK_INSTROOT}}"

[ -f "$$FH_ROOT/usr/share/rpcd/ucode/fh_dashboard.uc" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/ucode/fh_dashboard.uc"
[ -f "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-dashboard.json" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/acl.d/luci-app-foxhound-dashboard.json"

[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

define Package/luci-app-foxhound-dashboard/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

case "$$1" in
	upgrade|failed-upgrade|abort-upgrade|abort-install) exit 0 ;;
esac
[ "$${PKG_UPGRADE}" = "1" ] && exit 0

rm -f /etc/config/fh_dashboard
rm -rf /tmp/fh_dashboard
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/

[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

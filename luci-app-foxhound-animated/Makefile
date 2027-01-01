include $(TOPDIR)/rules.mk

LUCI_TITLE:=FoxHound Background Animations
LUCI_DESCRIPTION:=Animated background plugin for the FoxHound LuCI theme.
LUCI_DEPENDS:=luci-theme-foxhound +luci-app-foxhound-config +rpcd-mod-ucode +ucode-mod-fs +ucode-mod-uci
LUCI_EXTRA_DEPENDS:=luci-theme-foxhound (>=2.7.0-r11)
LUCI_PKGARCH:=all

PKG_VERSION:=1.2.5
PKG_RELEASE:=11
PKG_LICENSE:=Apache-2.0 MIT

CONFIG_LUCI_JSMIN:=
CONFIG_LUCI_CSSTIDY:=

define Package/luci-app-foxhound-animated/conffiles
/etc/config/fh_animations
endef

define Package/luci-app-foxhound-animated/postinst
#!/bin/sh
FH_ROOT="$${IPKG_INSTROOT:-$${APK_INSTROOT}}"
[ -f "$$FH_ROOT/usr/share/rpcd/ucode/foxhound_animated.uc" ] && chmod 0644 "$$FH_ROOT/usr/share/rpcd/ucode/foxhound_animated.uc"

[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/
[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

define Package/luci-app-foxhound-animated/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}$${APK_INSTROOT}" ] && exit 0

case "$$1" in
	upgrade|failed-upgrade|abort-upgrade|abort-install) exit 0 ;;
esac
[ "$${PKG_UPGRADE}" = "1" ] && exit 0

rm -f /etc/config/fh_animations
rm -f /tmp/luci-indexcache /tmp/luci-indexcache.*
rm -rf /tmp/luci-modulecache/
[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart 2>/dev/null

exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

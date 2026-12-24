# OpenWrt LuCI Theme : FoxHound

[![License](https://img.shields.io/github/license/fullband7/openwrt-theme-foxhound?logo=opensourceinitiative&logoColor=white)](https://github.com/fullband7/openwrt-theme-foxhound/blob/main/LICENSE)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-24.10%20%7C%2025.12-blue?style=flat-square&logo=openwrt&logoColor=white)](https://github.com/fullband7/openwrt-theme-foxhound/releases)
[![Downloads](https://img.shields.io/github/downloads/fullband7/openwrt-theme-foxhound/total?logo=github&logoColor=white)](https://github.com/fullband7/openwrt-theme-foxhound/releases)

[Live Demo](https://fullband7.github.io/openwrt-theme-foxhound/demo) · [Installation](#-installation) · [Customization](#-customization) · [Contributing](#-contributing)

<br>

<img src="docs/showcase/banner.png" alt="FoxHound dashboard" width="900">

<br>

FoxHound rebuilds the default LuCI Bootstrap look from the ground up. You get a live dashboard, a polished dark and light interface, and a layout that feels right on phones and tablets, all while keeping LuCI as familiar as ever.

> **Try it first :** the [live demo](https://fullband7.github.io/openwrt-theme-foxhound/demo) runs the full interface in your browser.

| Feature | Description |
|---|---|
| 📊 **Live dashboard** | Real-time widgets for CPU, memory, storage, temperature, Wi-Fi clients, Ethernet ports, VPN status, uptime and internet connectivity at a glance. |
| 🧩 **Your dashboard, your way** | Turn widgets on or off and drag them into the order you like. |
| 🎨 **Color palettes** | Dark and light palettes included. Drop in your own palette file and it shows up in the settings automatically. |
| 🖼️ **Personal branding** | Set your own logo, wallpaper and login page look right from the settings page. |
| 📌 **Custom taskbar** | Choose which pages appear in the taskbar and drag them into your preferred order. |
| 🔍 **Quick search** | Find any LuCI setting from the search bar at the top of every page. |
| 📱 **Fully responsive** | Touch-friendly controls, reflowed tables and a collapsible sidebar. Tested down to 320px on iOS and Android. |
| 🔌 **PassWall2 ready** | PassWall2 pages are detected and styled to match, with no broken layouts. |
| 🔄 **Update notifications** | the theme tells you when a new release is available and shows the release notes inside LuCI. |
| 🚀 **Fast and light** | A rewritten stylesheet built on modern CSS, with smooth and lightweight animations. |

## 📱 Fully Responsive

<img src="docs/showcase/mockup.png" alt="Fully Responsive" width="700">

<br>

Every page is adapted to phones, tablets and desktops, so managing your router from your pocket feels as comfortable as doing it from a monitor.

- **Adapts to every screen size.** Multiple breakpoints cover everything from wide desktop displays down to 320px phones. The dashboard grid reflows from several columns into a clean single column.
- **Collapsible navigation.** On small screens the sidebar becomes a slide-in menu that opens from a Menu button and closes with a tap outside it.
- **Built for touch.** Larger buttons, form fields and dropdowns are easy to tap accurately.
- **PassWall2 included.** Its pages, including the node list and ACL, have dedicated mobile layouts, so nothing breaks or scrolls sideways.
- **Tested on iOS and Android.** Checked on a range of screen sizes, down to 320px.

## 📋 Compatibility

| OpenWrt | Package manager |
|---------|-----------------|
| 25.12   | `apk`           |
| 24.10   | `opkg`          | 

FoxHound is built for personal use and may look slightly different on some devices. If you spot a color or layout issue, please [open an issue](https://github.com/fullband7/openwrt-theme-foxhound/issues) and include your router model and OpenWrt version.

## 📥 Installation

Connect to your router over SSH and run :

```sh
wget -qO /tmp/foxhound-installer.sh https://raw.githubusercontent.com/fullband7/openwrt-theme-foxhound/main/installer.sh && sh /tmp/foxhound-installer.sh; rm -f /tmp/foxhound-installer.sh
```

The installer does everything for you :

- Detects your OpenWrt version and picks the right package (`.apk` or `.ipk`)
- Downloads and installs the latest release
- Activates FoxHound as your LuCI theme

The APK packages are signed. If you wish to install the theme manually, use the public key once so `apk` can verify the package :

```sh
cat > /etc/apk/keys/foxhound.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEwaxp/dkyRae6qdyLckVmyiS4lRCS
NjKGpEhDaGDD8P6YFic1rO6pIrapaUS20Iyyf4ovJ+Ttv1WQcli0nbSp6g==
-----END PUBLIC KEY-----
EOF
```

When it finishes, reload LuCI in your browser (`Ctrl + F5`) and log in.

## 🎨 Customization

Open **System → Theme Settings** in LuCI to :

- Choose a color palette
- Change the subtitle text under your router name
- Upload a logo and wallpaper for the dashboard and for the login page
- Enable, disable and reorder dashboard widgets

Logos support PNG, JPG, GIF and WEBP. Wallpapers support JPG. The maximum upload size is 4MB.

If you wish to raise the limit, edit `MAX_IMAGE_SIZE` in `/usr/share/rpcd/ucode/foxhound.uc`</br>
The value is in bytes: 4MB is `4194304`, 8MB is `8388608`, and 10MB is `10485760`. The upload dialog checks the size in the browser as well, so `fhMaxUploadSize` in `/usr/share/ucode/luci/template/foxhound/custom.ut` must be changed to the same value, otherwise files over 4MB are still blocked before they are uploaded. For 8MB, run :

```sh
sed -i 's/const MAX_IMAGE_SIZE = 4194304;/const MAX_IMAGE_SIZE = 8388608;/; s/Maximum Upload Size is 4 MB/Maximum Upload Size is 8 MB/g' /usr/share/rpcd/ucode/foxhound.uc
sed -i 's/fhMaxUploadSize=4194304/fhMaxUploadSize=8388608/; s/Maximum Upload Size is 4 MB/Maximum Upload Size is 8 MB/g; s/Maximum upload size is 4MB/Maximum upload size is 8MB/' /usr/share/ucode/luci/template/foxhound/custom.ut
rm -rf /tmp/luci-modulecache
/etc/init.d/rpcd restart
```

Then hard-refresh the page in your browser. For another size, replace `8388608` and `8 MB`/`8MB` in the commands above with the byte value and label you want. Theme updates overwrite both files, so repeat this after updating if you still want the higher limit.

### Create your own palette

Every color, radius and shadow in FoxHound is a CSS custom property, so a palette is just one small CSS file.

1. Copy `dark.css` or `light.css` from the palette folder on your router :

   ```
   /www/luci-static/foxhound/resources/css/palette/
   ```

2. Rename the copy, for example `ocean.css`, and edit the colors you want to change.
3. Open **Theme Settings**. Your palette appears in the color palette list, ready to select.

Palette file names can use letters, numbers, `-` and `_` only.

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository and create a feature branch.
2. Keep style changes inside the existing CSS variable system.
3. Test on a real OpenWrt device or VM before opening a pull request.
4. Update the documentation if you add new components.

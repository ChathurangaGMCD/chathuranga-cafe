# Chathuranga Café

A responsive single-page café demo for ordering coffee, juice, and ice cream
for pickup at five sample Sri Lankan branches.

## Run locally

1. Extract the ZIP and open the `Chathuranga-Cafe` folder in VS Code.
2. Open a terminal in that folder. With Python 3 installed, run:

   **Windows PowerShell**

   ```powershell
   py -m http.server 8000 --bind 127.0.0.1 --directory dist
   ```

   **macOS or Linux**

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
   ```

3. Visit [http://localhost:8000](http://localhost:8000).
4. Press Ctrl+C in the terminal to stop the server.

## Try the full flow

1. Open **Branches**, choose a pickup location, and select a menu item.
2. Open **Bag**, add sample contact details, and place the pickup order.
3. Open **Demo staff dashboard** in the footer and select the same branch.
   The order appears with status **Received**, and the purchased quantity is
   deducted from that branch's stock.
4. Change an item price or stock quantity, save, and check the **Price list**
   or **Menu** for the update.

## Project files

- `dist/index.html` — app shell, navigation, and footer.
- `dist/style.css` — responsive café theme and layouts.
- `dist/app.js` — page navigation, sample menu and branches, bag, checkout,
  inventory management, and order status.
- `dist/logo.svg` — original Chathuranga Café logo and favicon.

Menu and hero photography load from Unsplash over the internet. The
application uses HTML, CSS, and vanilla JavaScript with no build step.
Menu changes, stock, and demo orders are stored in the current browser.
Use sample customer data. Orders are simulated and payment is described as
pay at pickup. This version has no shared database, staff authentication, or
payment integration.

## Run with Java on Windows

With a JDK that includes the HTTP server module, run this in PowerShell from
the extracted `Chathuranga-Cafe` folder:

```powershell
java -m jdk.httpserver -b 127.0.0.1 -p 8000 -d (Resolve-Path .\dist).Path
```

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000). Keep using the same local
URL to keep the browser's existing café data.

## Page files

| Page | File |
| --- | --- |
| Home | `dist/index.html` |
| Menu | `dist/menu.html` |
| Price List | `dist/price-list.html` |
| Branches | `dist/branches.html` |
| Bag | `dist/bag.html` |
| Staff Dashboard | `dist/dashboard.html` |

The pages link to one another directly and share the stylesheet, logo, and
application script.

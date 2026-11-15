# Paid version: conditions and options

Status: input for a decision. Payments are not implemented yet. Record the decision as an ADR.

> Fees and rules change. Before you decide, check the current terms on the Google and payment provider websites.

## Main limitation

The Chrome Web Store no longer sells extensions. Google shut down Chrome Web Store Payments in 2020–2021. You cannot set a price or in-app payment in the store. An install from the store is always free.

So a paid version must work like this:

1. The user installs the extension for free.
2. The extension offers a purchase through an external payment provider.
3. The provider issues a license (an account or a key).
4. The extension verifies the license and unlocks the paid features.

## Chrome Web Store conditions

| Condition | What it means for SuperTab |
|---|---|
| Developer registration | One-time fee of 5 USD. |
| Trader status (EU DSA) | A developer who earns money from an extension is a trader. The trader must give and verify a name or company, address, e-mail and phone number. The store shows these data publicly. |
| Store description | The description must clearly say which features are paid and what they cost. It must not promise paid features as free. |
| No remote code | License verification is only an API request. The code of the paid features must be in the package. |
| Permissions | License verification needs access to the provider's domain (e.g. `https://extensionpay.com/*`). Justify the new permission in an ADR and in [listing.md](listing.md). On update, Chrome can disable the extension until the user accepts the new permission. |
| Privacy | The payment provider receives the e-mail and payment data. Add this to [privacy-policy.md](privacy-policy.md) and to the "Data usage" form (Personally identifiable information, Financial and payment information). |

## Taxes and company (Slovakia)

- Selling is a business. You need a trade license or a company (e.g. Softverse).
- A digital service for a consumer in the EU: VAT by the customer's country (OSS scheme). The standard rate in Slovakia is 23 %.
- A **merchant of record** provider (Paddle, Lemon Squeezy) is the seller to the customer. It collects and pays VAT in all countries and issues the invoice. You get a payout and invoice only the provider.
- With Stripe and no merchant of record, you handle VAT and invoices yourself.

## Payment providers

| Provider | How it works | Fee (approximate, verify) | Good for |
|---|---|---|---|
| ExtensionPay | A library for extensions on top of Stripe. License by e-mail, no own server. | approx. 5 % + Stripe fee | Fastest setup. You handle VAT yourself with Stripe Tax. |
| Lemon Squeezy | Merchant of record. License keys and an API to verify them. | approx. 5 % + 0.50 USD per payment | One-time license. It handles VAT for you. |
| Paddle | Merchant of record. | approx. 5 % + 0.50 USD per payment | Subscriptions and larger volume. |
| Stripe | Payment gateway. You build the licenses and the server yourself. | approx. 1.5 % + €0.25 (EU cards) | Only if you have your own backend. |

## Price €1.99: what is left

Example: a customer from Slovakia, price with VAT €1.99, merchant of record with a fee of 5 % + 0.50 USD.

| Item | Amount |
|---|---|
| Price for the customer | €1.99 |
| VAT 23 % | −€0.37 |
| Provider fee | approx. −€0.56 |
| **Left before income tax** | **approx. €1.06** |

At a low price, the fixed fee per payment takes a large part. At €3.99, approx. €2.58 is left. At €4.99, approx. €3.35 is left.

## Sales model

| Model | Advantages | Disadvantages |
|---|---|---|
| Whole extension paid (after install, only a payment screen) | Simple. | The user cannot try it. Bad reviews come: "does not work without payment". The store does not show the price. |
| Trial period (e.g. 14 days), then payment | The user tries everything. | You must measure the time from install. Bad reviews can come when the trial ends. |
| **Freemium: basic features free, Pro for a one-time payment (recommended)** | More installs and reviews. The store ranks extensions with many users higher. | You must set the line between Free and Pro. |

Proposed split for freemium:

- **Free:** new tab, clock, ⌘K search, Top Sites, max. 3 bookmark groups, weather, calendar, tasks.
- **Pro:** unlimited groups, page previews, Time online, Downloads, custom header layout, your own background image, settings sync.

## Recommended steps

1. Publish version 1.0 for free. Get the first users and reviews.
2. Decide the model and the provider. Write an ADR.
3. Implement the license: verification at start, a cache of the result in `chrome.storage`, offline operation (e.g. 7 days without verification).
4. Update the privacy policy, the store description and the trader status.
5. Publish the version with Pro. You can give Pro to the existing users for free as a thank-you.

Code in the browser verifies the license, so an experienced user can bypass it. At a price of a few euros, this is not worth solving.

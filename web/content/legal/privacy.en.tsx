/** Privacy policy in English. */
export function PrivacyEn() {
  return (
    <>
      <p>Effective from 30 December 2026.</p>
      <p>
        Skarb encrypts your entries on your device. If you have an account, we
        store the ciphertext and cannot read it. Without an account we receive
        none of your entries. There are no ads. The Mac app has no analytics
        either.
      </p>
      <h2>Your passwords</h2>
      <ul>
        <li>
          Names, addresses, logins, passwords, notes and files with their names
          are encrypted by the app on your Mac. Only their ciphertext is sent.
        </li>
        <li>
          The master password and the key made from it never leave your device.
          If you forget the master password, we cannot restore your entries.
        </li>
        <li>
          You can add a hint for the master password. The hint is the only field
          that is not encrypted on your device: you need it before the vault
          opens. The server encrypts it in the database with its own key and
          returns it only to you after you sign in. We are technically able to
          read it, so do not write the password in it.
        </li>
        <li>The Mac app does not load its code from our server.</li>
        <li>
          How the encryption works and what it does not protect from is
          described{" "}
          <a href="https://github.com/rus-inozemtsev/skarb#encryption">
            on GitHub
          </a>
          .
        </li>
      </ul>
      <h2>The app without an account</h2>
      <ul>
        <li>
          The Mac app keeps the vault in an encrypted file on your computer. It
          works without a connection and without an account.
        </li>
        <li>Until you sign in, the app sends nothing to us.</li>
        <li>
          To find updates, the app asks GitHub for its latest version at launch
          and about once an hour. GitHub sees your IP address, but nothing about
          your vault. An update is installed only when you ask for it.
        </li>
        <li>
          After you sign in, the app uploads the encrypted vault to your account
          and keeps it in sync. If you sign out, the encrypted copy stays on the
          computer.
        </li>
      </ul>
      <h2>The browser extension</h2>
      <ul>
        <li>
          The extension reads a page only after you click its icon. It gets the
          logins from the app on your computer and sends them neither to us nor
          to GitHub.
        </li>
        <li>
          If you installed the extension by hand, it asks GitHub for the latest
          version when you open its window, at most once a day. GitHub sees your
          IP address, but nothing about the page or your logins.
        </li>
      </ul>
      <h2>The copy in the browser</h2>
      <ul>
        <li>
          The vault used to open on the website too. If you opened it there and
          did not sign out on this website, this browser still has a copy of it.
          The website no longer reads this copy.
        </li>
        <li>
          The entries and the files in the copy are encrypted. The salt, the
          encrypted key, the hint, your name and your email are not, so a person
          with access to your computer profile can read them.
        </li>
        <li>
          To delete the copy and the length of a new password that you chose
          there, delete the data of skarb.plotno.by in the browser settings.
        </li>
      </ul>
      <h2>What the server stores for an account</h2>
      <ul>
        <li>
          For the vault: the identifier of your account, the encrypted key, the
          salt, the hint if you added one, and the time of creation.
        </li>
        <li>
          For each entry: a random identifier, the ciphertext, the number of the
          revision and the time of the last change. From this we can see how
          many entries you have, their approximate size and when they changed.
        </li>
        <li>
          For each file: a random identifier, the entry it belongs to, the
          encrypted name, the encrypted contents, their size and the time of the
          upload. We see neither the name nor the type of the file.
        </li>
      </ul>
      <h2>The account</h2>
      <p>
        You sign in through account.plotno.by, the common account of the plotno
        services.
      </p>
      <ul>
        <li>
          It stores your name, your email, your language, a hash of the account
          password, and for each sign-in its time, the IP address and the
          browser details.
        </li>
        <li>
          Letters that confirm the email or reset the password are sent through
          Resend, which receives your email address. See its{" "}
          <a href="https://resend.com/legal/privacy-policy">privacy policy</a>.
        </li>
        <li>The Mac app keeps the sign-in token in the macOS Keychain.</li>
      </ul>
      <h2>Cookies</h2>
      <ul>
        <li>
          When you sign in, account.plotno.by sets the cookies that keep you
          signed in. They work on plotno.by and its subdomains. Signing out ends
          the session.
        </li>
        <li>
          The language that you choose is kept in the cookie “language” on
          plotno.by for a year, and in your account if you are signed in.
        </li>
        <li>We set no cookies for ads or analytics.</li>
        <li>
          To know how many people visit the site, we count page visits. Umami
          does this on our server. It stores the address of the page, the site
          that you came from, your browser, system, device type, screen size,
          language, country, region and city. The location comes from your IP
          address, and the IP address itself is not stored. Umami recognizes
          repeated visits by a code that it computes from the IP address and the
          data about the browser. The code changes once a month.
        </li>
        <li>
          The local storage of your browser keeps one record: that you have
          closed the message about cookies. You can delete it in the browser
          settings.
        </li>
        <li>
          The website is served through our server in Russia. It passes
          encrypted requests to the main server and sees your IP address, but
          not the contents of the requests.
        </li>
      </ul>
      <p>
        The Mac app is downloaded from GitHub, which handles your data under its{" "}
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          privacy statement
        </a>
        .
      </p>
      <h2>Deletion</h2>
      <ul>
        <li>
          You can delete an entry or a file at any time. It is removed from our
          server when the app syncs. The files of an entry are deleted together
          with it.
        </li>
        <li>
          The settings of the app have a button that deletes the vault from this
          Mac. The account keeps its own copy.
        </li>
        <li>
          Another button in the settings deletes the vault with all entries and
          files from the account. Your Macs keep their copies.
        </li>
        <li>
          There is no button yet that deletes the account itself. Write to us to
          delete it.
        </li>
      </ul>
      <h2>Contact</h2>
      <p>
        Write to us through{" "}
        <a href="https://github.com/rus-inozemtsev/skarb/issues">
          GitHub issues
        </a>
        . Issues are public, so do not put your email or passwords there: say
        what you need, and we will agree on how to continue.
      </p>
      <h2>Changes</h2>
      <p>
        If the way we handle data changes, we will update this page and the date
        at the top.
      </p>
    </>
  );
}

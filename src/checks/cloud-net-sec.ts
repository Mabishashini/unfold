import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  cicd: [
    [
      'Ravi often forgets to run the tests on busy days. What solves this for good?',
      ['A machine runs them every time', 'A note on his screen', 'Fewer releases each week', 'A second person who reminds him'],
      'People forget, machines do not. Every commit is built and tested at once.',
      2,
    ],
    [
      'Why is the same package tested and then released, not built again?',
      ['So you release what you tested', 'So the package gets smaller', 'So the tests can be skipped', 'So two versions are live'],
      'A second build could differ a little. Then nobody has tested what customers get.',
      3,
    ],
    [
      'Errors rise right after a release. What do you do first?',
      ['Put the old version back', 'Look for the bug in the code', 'Write one more test', 'Wait for the next release'],
      'First help the users, then look for the bug calmly.',
      6,
    ],
  ],
  deploys: [
    [
      'During a rolling update, Asha meets the new version, then the old one. Why?',
      ['Both are live for a while', 'Her phone is out of date', 'The balancer is broken', 'The update was undone'],
      'Servers change one after another. So both versions must work side by side.',
      3,
    ],
    [
      'You want to be able to go back in seconds. Which way fits best?',
      ['Blue-green', 'Stop all, then start', 'One server at a time', 'Changing the database first'],
      'The old set is still running. You only move the switch back. The price is twice the servers.',
      5,
    ],
    [
      'A new version has a bug that tests did not find. Which release hurts the fewest people?',
      ['A canary with 5%', 'Blue-green for everyone', 'A release at night', 'A rolling update to the end'],
      'Only 5% of users meet the bug, and the error numbers show it early.',
      6,
    ],
    [
      'Version 2 needs the column “phone” to be called “mobile”. What comes first?',
      ['Add “mobile”, keep “phone”', 'Rename it at midnight', 'Delete “phone” at once', 'Stop version 1 everywhere'],
      'Version 1 is still running and needs “phone”. Remove it later, when nobody uses it.',
      9,
    ],
  ],
  docker: [
    [
      'An app works on a laptop and crashes on the server. What is the most likely reason?',
      ['The server has other libraries', 'The server is further away', 'The code changed on the way', 'The laptop has a bigger screen'],
      'The code is the same, but what it needs around it is not. So pack both together.',
      1,
    ],
    [
      'Each small code change makes the build install everything again. How do you fix it?',
      ['Copy the code last', 'Copy the code first', 'Remove all the layers', 'Build on a faster laptop'],
      'A changed layer rebuilds all layers above it. With the code last, the slow install below stays in the cache.',
      5,
    ],
    [
      'A container writes a file. You remove the container. Where is the file?',
      ['It is gone', 'In the image', 'In the registry', 'On your laptop'],
      'The file was in the container’s own thin layer. The image below never changes.',
      6,
    ],
    [
      'Why does a container start faster than a virtual machine?',
      ['It starts no operating system', 'It has no files inside', 'It uses a better processor', 'It is never really started'],
      'It is a normal process that shares the kernel. A virtual machine must first start a whole system.',
      9,
    ],
  ],
  serverless: [
    [
      'A job runs for 2 minutes a day. Why can a function be cheaper than a server?',
      ['You pay only while it runs', 'Functions are always free', 'It uses no computer at all', 'The server has more memory'],
      'A server costs money all day, also while it waits.',
      6,
    ],
    [
      'The first call in the morning takes a second longer than the others. Why?',
      ['A new copy has to start', 'The network has to reconnect', 'The photo is larger in the morning', 'The price is higher in the morning'],
      'After a quiet night, no copy is running. Starting one is called a cold start.',
      4,
    ],
    [
      'A function saves a counter in its own memory. Sometimes it is back at 0. Why?',
      ['Its copy was removed', 'Another user set it to 0', 'Functions cannot count', 'The counter was too large'],
      'A copy can go away at any time, and two calls may use two copies. So save it in a store outside.',
      5,
    ],
  ],
  browser: [
    [
      'A page stays white until a large script has loaded. What is the easiest fix?',
      ['Load it with defer', 'Put it in the head twice', 'Make the window smaller', 'Add more CSS rules'],
      'A plain script stops the reading. With defer, the page is read first and the script runs after.',
      8,
    ],
    [
      'You animate the height of a box, and it jerks. What is smoother?',
      ['Moving it with transform', 'Changing its width instead', 'Using a larger font', 'Hiding the box first'],
      'A new height moves everything below, so the layout is done again each time. Transform mostly needs only the last step.',
      9,
    ],
    [
      'An element is set to display: none. Is it in the render tree?',
      ['No, it is not drawn', 'Yes, but it is white', 'Yes, at the very end', 'Only on large screens'],
      'The render tree holds only what will show. The element still exists in the DOM.',
      4,
    ],
    [
      'You want 60 pictures a second. How long may one take?',
      ['About 16 ms', 'About 60 ms', 'About 1 second', 'About 100 ms'],
      '1,000 ms ÷ 60 is about 16.7. Longer, and one picture is missed.',
      10,
    ],
  ],
  dnsdeep: [
    [
      'What does a root server answer when asked for shop.example.com?',
      ['Who keeps .com', 'The address itself', 'That it does not exist', 'The name of the owner'],
      'It does not know the address. It only points to the next keeper, step by step.',
      3,
    ],
    [
      'Ravi asks for the same name one minute after Asha. Why is it quicker?',
      ['The resolver remembers it', 'His phone is newer', 'The root server was faster', 'He uses a shorter name'],
      'The answer is kept as long as its TTL says, so nobody else is asked.',
      5,
    ],
    [
      'You move your site on Saturday. What should you do on Friday?',
      ['Lower the TTL', 'Delete the record', 'Switch off the old server', 'Buy a second name'],
      'With a TTL of 60 seconds, old answers are gone a minute after the switch.',
      9,
    ],
    [
      'Which record says: this name is only another name for that one?',
      ['CNAME', 'A', 'MX', 'AAAA'],
      'A and AAAA give addresses. MX names the mail server.',
      7,
    ],
  ],
  ip: [
    [
      'Your phone is 192.168.1.23 with /24. Which one is in the same network?',
      ['192.168.1.77', '192.168.2.23', '193.168.1.23', '10.0.1.23'],
      'With /24, the first three numbers are the network. Only the last one may differ.',
      3,
    ],
    [
      'Millions of homes use 192.168.1.23. Why is there no mix-up?',
      ['They are used only inside', 'Each has a secret ending', 'The router changes them daily', 'The internet sorts them by name'],
      'Private addresses stay at home. Outside, only the router’s public address is seen.',
      5,
    ],
    [
      'Two phones at home ask the same website. How does the router know whose answer is whose?',
      ['By the port number', 'By the size of the answer', 'By the name of the site', 'By who asked first'],
      'It gave each conversation its own port, and looks it up in its list.',
      7,
    ],
    [
      'Why was IPv6 made?',
      ['IPv4 has too few addresses', 'IPv4 is not secret enough', 'IPv4 works only at home', 'IPv4 numbers are hard to read'],
      '32 bits give about 4.3 billion addresses, fewer than people on Earth. 128 bits are enough for all.',
      9,
    ],
  ],
  proxies: [
    [
      'An office wants to block one dangerous site for 50 computers. What is the least work?',
      ['One rule on a forward proxy', 'A rule on every computer', 'A reverse proxy at the site', 'A longer password for everyone'],
      'All traffic leaves through one place, so one rule is enough.',
      4,
    ],
    [
      'Visitors see one address, but ten servers do the work. What stands in front?',
      ['A reverse proxy', 'A forward proxy', 'A VPN', 'A DNS root server'],
      'It works for the website: it takes each request and passes it to a server behind.',
      5,
    ],
    [
      'Your logs show the same address for every visitor. Why?',
      ['You see the proxy’s address', 'All visitors share a house', 'The logs are saved twice', 'The visitors use one phone'],
      'The proxy makes the request to your server. The real address is in the header X-Forwarded-For.',
      7,
    ],
  ],
  vpn: [
    [
      'Asha uses a VPN in a café. What can the Wi-Fi owner still see?',
      ['That she talks to a VPN', 'Which sites she visits', 'What she types', 'Her password'],
      'Each packet is locked inside another one. From outside, all of them go to the VPN server.',
      3,
    ],
    [
      'With a VPN on, Asha logs in to a shop. Does the shop know who she is?',
      ['Yes, she logged in', 'No, the VPN hides her', 'Only the city she is in', 'Only after she pays'],
      'A VPN hides the address, not the account.',
      4,
    ],
    [
      'A firewall has rules for ports 80 and 443 only. A packet comes for port 22. What happens?',
      ['It is dropped', 'It goes to port 80', 'It waits for a rule', 'It is sent back open'],
      'What is not allowed does not get in.',
      6,
    ],
  ],
  https: [
    [
      'Two people agree on a secret while everyone listens. How is that possible?',
      ['They never send the secret itself', 'They whisper it in the first packet', 'The listener hears only half of it', 'The secret is changed every second'],
      'Each sends only a mixed result. To reach the shared number, you need one of the two secrets.',
      3,
    ],
    [
      'A thief copies a shop’s certificate. Why can he still not play the shop?',
      ['He lacks the private key', 'The copy has expired', 'The phone knows his address', 'Certificates are secret'],
      'The certificate is public. But the shop must also sign this conversation, and only the private key can do that.',
      6,
    ],
    [
      'You see the lock in the address bar. What does it promise?',
      ['A private line to this name', 'That the shop is honest', 'That the prices are right', 'That no virus is there'],
      'A fake shop can have a certificate too. So also read the name.',
      10,
    ],
    [
      'After the handshake, why do both sides use one shared key?',
      ['It is much faster', 'It is easier to guess', 'It never changes', 'It is known to everyone'],
      'Public key maths is slow. It is used once to agree on the fast key.',
      9,
    ],
  ],
  oauth: [
    [
      'Planner wants to read your calendar. Why not give it your Google password?',
      ['It would open everything', 'It is too long to type', 'Google changes it daily', 'Planner could not read it'],
      'A token opens only what you allowed, and you can cancel it alone.',
      2,
    ],
    [
      'Where do you type your password when you sign in with Google?',
      ['Only on Google’s page', 'In the app, once', 'In an email to the app', 'On both pages'],
      'The app never sees it. That is the whole point.',
      4,
    ],
    [
      'A bad app catches the code. With PKCE, why is it useless?',
      ['It lacks the first secret', 'The code is too short', 'Google calls the user', 'The code is in the browser'],
      'Planner showed only the hash at the start. The secret itself is needed to get the token.',
      8,
    ],
    [
      'An app needs to know who the user is, not only read the calendar. What does it use?',
      ['OpenID Connect', 'A refresh token', 'A wider scope', 'PKCE'],
      'OAuth says what an app may do. OpenID Connect adds a signed ID token about the person.',
      10,
    ],
  ],
  passkeys: [
    [
      'A fake bank page looks perfect. Why does a passkey not work there?',
      ['The address is different', 'The colours are different', 'The phone asks the bank', 'The fake page is too slow'],
      'The key belongs to one address. The browser tells the phone the real one, so there is nothing to sign with.',
      4,
    ],
    [
      'A bank’s table with all public keys is stolen. What can the thief do with them?',
      ['Nothing useful', 'Log in as anyone', 'Make new passkeys', 'Find the private keys'],
      'A public key can only check a signature. It cannot make one.',
      5,
    ],
    [
      'Why does the bank send a new random number each time?',
      ['An old answer cannot be reused', 'It makes the login faster', 'It counts the logins', 'It replaces the public key'],
      'If the number were always the same, a thief could copy one signed answer and send it again.',
      3,
    ],
  ],
  passwords: [
    [
      'A site can email you your old password. What does that tell you?',
      ['It is stored in a readable way', 'The site is very careful', 'It is stored as a slow hash', 'Your email is not safe'],
      'With a hash, nobody could read it back. A careful site sends a link to set a new one.',
      10,
    ],
    [
      'Ravi and Meena use the same password. With salt, what does the table show?',
      ['Two different hashes', 'Two equal hashes', 'Two equal passwords', 'One row for both'],
      'Each gets own random characters before hashing. So ready-made lists fail too.',
      7,
    ],
    [
      'Why is a fast hash such as SHA-256 a poor choice here?',
      ['Guessing is fast too', 'It can be run backwards', 'It gives random answers', 'It is too long to store'],
      'Thieves can try billions of guesses a second. Argon2id is slow on purpose.',
      5,
    ],
    [
      'How does a site check your password if it never saved it?',
      ['It hashes what you typed', 'It asks you twice', 'It runs the hash backwards', 'It asks another site'],
      'Same salt, same input, same hash. So it compares the two hashes.',
      9,
    ],
  ],
  'public-key': [
    [
      'Asha locks a message with Ravi’s public key. Who can open it?',
      ['Only Ravi', 'Asha and Ravi', 'Everyone with the public key', 'Nobody'],
      'What the public key locks, only the private key opens. Not even Asha can.',
      2,
    ],
    [
      'Ravi signs a file with his private key. What can others check?',
      ['That it is his, unchanged', 'What his private key is', 'Who else has read it', 'When he will sign again'],
      'The public key checks the signature. One changed letter, and it no longer fits.',
      5,
    ],
    [
      'Why not lock a whole film with a public key?',
      ['It is far too slow', 'Films have no key', 'The film gets shorter', 'It can be opened by all'],
      'So share a fast key this way, once, and lock the film with that one.',
      6,
    ],
  ],
  'sql-injection': [
    [
      'Why can typed text become a command?',
      ['It is glued into the command', 'The database trusts long names', 'The user has a password', 'The page has no HTTPS'],
      'A quote mark ends the name early, and the rest is read as part of the command.',
      2,
    ],
    [
      'With parameters, someone types the same trick. What does the database do?',
      ['It looks for that odd name', 'It shows the whole table', 'It deletes the last row', 'It stops working'],
      'The command is already fixed. The input can only fill the gap as a value.',
      5,
    ],
    [
      'Users may choose the column to sort by. How do you do that safely?',
      ['Choose from a fixed list', 'Put it in a parameter', 'Glue it into the command', 'Remove all quote marks'],
      'A parameter holds a value, not a column name. So compare with the few names you allow.',
      6,
    ],
  ],
  xss: [
    [
      'A comment contains a script, and every visitor runs it. What did the site forget?',
      ['To escape the text', 'To use HTTPS', 'To hash the comment', 'To log out the visitors'],
      'Printed as safe codes, the script is only shown as text. The browser runs nothing.',
      4,
    ],
    [
      'Why is a script inside a comment so dangerous?',
      ['It acts as the visitor', 'It makes the page longer', 'It changes the server’s password', 'It is hidden from the browser'],
      'The browser cannot tell it from the site’s own code. So it can read her page and send requests in her name.',
      3,
    ],
    [
      'The cookie is HttpOnly. What can an injected script still do?',
      ['Send requests as Asha', 'Read her login cookie', 'Nothing at all', 'Learn her password at once'],
      'It cannot read the cookie, but the browser still sends it along. It limits the harm, it does not stop XSS.',
      6,
    ],
  ],
};

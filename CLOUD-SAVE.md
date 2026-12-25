# Cloud Save

The copy of the game on GitHub Pages can keep saves in a free Firebase project of your own. Until that is set up, saves stay in the browser and can be moved with a save code.

## Turn it on

1. Open https://console.firebase.google.com and create a project. Analytics is not needed, and neither is a paid plan.
2. Open **Firestore Database**, choose **Create database**, keep the id `(default)`, pick a region and start in **production mode**.
3. Open the **Rules** tab, replace everything with the rules below and press **Publish**.
4. Copy the **Project ID** from Project settings into `cloud-config.js`: `window.EB_CLOUD={project:'your-project-id'};`

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /saves/{id} {
      allow get: if true;
      allow create, update: if id.matches('^[A-Za-z0-9_-]{43}$')
        && request.resource.data.keys().hasOnly(['d', 't'])
        && request.resource.data.d is string
        && request.resource.data.d.size() < 40000
        && request.resource.data.t is int;
    }
  }
}
```

Nobody can list or delete saves with these rules.

## How it stays safe

- The player gets a random 100 bit key such as `EB-XXXX-XXXX-XXXX-XXXX-XXXX`. There is no name, email or password.
- The document name and the encryption key (AES-GCM) are both derived from it in the browser. Firebase stores unreadable text under a name nobody can guess.
- Whoever has the key can open that save, and a lost key cannot be recovered.
- The project ID is not a secret. Never put a service account file or a private key in this repository.
- Someone could still fill the free quota with junk. Saving then pauses for the day, and the browser copy keeps working.

## Save codes

A save code holds progress and settings, nothing about the player. It is copied once: the two places are not connected. Whatever is pasted is checked field by field before the game uses it.

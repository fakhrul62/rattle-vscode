# Publishing

Releases go to two stores. `.github/workflows/publish.yml` publishes to each one whose token is set, whenever a
GitHub release is published (or by hand, from the Actions tab).

## Open VSX (VSCodium, Cursor, Windsurf, Gitpod)

1. Sign in at https://open-vsx.org with GitHub, and sign the Eclipse publisher agreement when it asks.
2. Settings → Access Tokens → create one.
3. In this repository: Settings → Secrets and variables → Actions → New repository secret, `OVSX_PAT`.

The workflow creates the `fakhrul62` namespace the first time.

## VS Code Marketplace

1. Create a publisher named `fakhrul62` at https://marketplace.visualstudio.com/manage. The name must match `publisher` in `package.json`.
2. Create a Personal Access Token in Azure DevOps (https://dev.azure.com, User settings → Personal access tokens) with organization "All accessible organizations" and the scope **Marketplace → Manage**.
3. Add it here as the secret `VSCE_PAT`.

## A release

Bump `version` in `package.json` and the changelog, push, then:

```sh
npx vsce package
gh release create v0.2.0 rattle-lang-community-0.2.0.vsix --notes-file - < notes.md
```

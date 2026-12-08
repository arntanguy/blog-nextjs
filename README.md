This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Nix

The flake targets `x86_64-linux` and packages the Next.js standalone server.

```bash
nix run
nix develop
nix build
```

To use it from a NixOS configuration:

```nix
{
  inputs.blog-nextjs.url = "github:arntanguy/blog-nextjs";

  outputs = { self, nixpkgs, blog-nextjs, ... }: {
    nixosConfigurations.server = nixpkgs.lib.nixosSystem {
      system = "x86_64-linux";
      modules = [
        blog-nextjs.nixosModules.default
        {
          services.blog-nextjs = {
            enable = true;
            port = 3000;
            environment = {
              # Optional application environment variables.
            };
          };
        }
      ];
    };
  };
}
```

For a public HTTPS deployment, enable the module's nginx integration. Nginx
terminates TLS, while the blog service listens only on localhost:

```nix
{
  inputs.blog-nextjs.url = "github:arntanguy/blog-nextjs";

  outputs = { self, nixpkgs, blog-nextjs, ... }: {
    nixosConfigurations.server = nixpkgs.lib.nixosSystem {
      system = "x86_64-linux";
      modules = [
        blog-nextjs.nixosModules.default
        {
          services.blog-nextjs = {
            enable = true;
            port = 3000;
            nginx = {
              enable = true;
              domain = "blog.arntanguy.fr";
              acmeEmail = "admin@example.org";
              openFirewall = true;
            };
          };
        }
      ];
    };
  };
}
```

Before applying the configuration:

1. Point the domain's DNS `A`/`AAAA` record at the server.
2. Ensure the server is reachable on TCP ports 80 and 443. NixOS opens them
   automatically when `openFirewall = true`.
3. Replace the example ACME email address.
4. Apply the host configuration with `sudo nixos-rebuild switch --flake .#server`.

The first activation obtains the certificate through Let's Encrypt. NixOS
renews it automatically; nginx is reloaded when the certificate changes.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

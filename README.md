This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Nix

The flake targets `x86_64-linux` and packages the Next.js standalone server.

```bash
nix run
nix develop # or use `direnv allow`
nix build
```

Build a Docker/OCI image directly from the flake:

```bash
nix build .#docker
docker load < result
docker run --rm -p 3000:3000 blog-nextjs:latest
```

The generated image contains the Nix-built standalone application and Node.js
runtime. It listens on port 3000 and runs the same launcher as `nix run`.
This is a minimal application container, not a full NixOS system container
and does not run systemd.

When the blog flake is an input of the host flake, NixOS can load the image
directly without a separate Docker build step:

```nix
{ inputs, pkgs, ... }:
{
  virtualisation.docker.enable = true;

  virtualisation.oci-containers = {
    backend = "docker";
    containers.blog-nextjs = {
      image = "blog-nextjs:latest";
      imageFile = inputs.blog-nextjs.packages.${pkgs.system}.docker;
      ports = [ "127.0.0.1:3000:3000" ];
      autoStart = true;
    };
  };
}
```

The host can then use nginx and ACME to proxy HTTPS traffic to
`127.0.0.1:3000`, as shown in the NixOS deployment example below. Keep the
catch-all `locations."/"` proxy: it forwards `/_next/image` to Next.js so
server-side image resizing is applied. Do not replace it with a filesystem
`root` or `alias` for `/_next`.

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

With `den`, the equivalent aspect can use the module's built-in nginx
integration:

```nix
{ inputs, ... }:
{
  flake-file.inputs.arntanguy-fr = {
    url = "github:arntanguy/blog-nextjs";
    inputs.nixpkgs.follows = "nixpkgs";
  };

  den.aspects.arntanguy-fr.nixos = { host, lib, ... }:
    assert lib.assertMsg (lib.hasAttr "public-uri" host)
      "blog: host ${host.hostName} must have a public-uri attribute";
    assert lib.assertMsg (lib.hasAttr "email" host)
      "blog: host ${host.hostName} must have an email attribute";
    {
      imports = [ inputs.arntanguy-fr.nixosModules.default ];

      services.blog-nextjs = {
        enable = true;
        port = 3000;
        nginx = {
          enable = true;
          domain = "blog-kai.${host.public-uri}";
          acmeEmail = host.email;
          openFirewall = true;
        };
      };
    };
}
```

The important setting is `services.blog-nextjs.nginx.enable = true`.
`nginx.domain` only supplies the virtual-host name; it does not enable nginx
by itself. The module then binds the Next.js service to `127.0.0.1:3000`,
creates the nginx virtual host, enables HTTPS, and configures ACME. Its
catch-all proxy also forwards `/_next/image` to Next.js for server-side image
resizing. This example intentionally contains no backup configuration.

To deploy the Docker image published by CI instead of importing the blog
flake, use a separate Den aspect:

```nix
{ den, ... }:
{
  den.aspects.arntanguy-fr-docker.nixos =
  {
    nixos = { config, host, lib, ... }:
    assert lib.assertMsg (lib.hasAttr "public-uri" host)
      "blog: host ${host.hostName} must have a public-uri attribute";
    assert lib.assertMsg (lib.hasAttr "email" host)
      "blog: host ${host.hostName} must have an email attribute";
    {
      virtualisation.docker.enable = true;

      virtualisation.oci-containers = {
        backend = "docker";
        containers.blog-nextjs = {
          image = "ghcr.io/arntanguy/blog-nextjs:latest";
          pull = "always";
          ports = [ "127.0.0.1:3000:3000" ];
          environment = {
            HOSTNAME = "0.0.0.0";
            NODE_ENV = "production";
            PORT = "3000";
          };
          autoStart = true;
        };
      };

      # The OCI module pulls with --pull=always whenever this service starts.
      # Make every NixOS generation restart it, so a switch downloads the
      # image currently published by CI.
      systemd.services."docker-blog-nextjs".restartTriggers = [
        config.system.nixos.label
      ];

      services.nginx = {
        enable = true;
        recommendedProxySettings = true;
        recommendedTlsSettings = true;
        virtualHosts."blog-kai.${host.public-uri}" = {
          enableACME = true;
          forceSSL = true;
          locations."/" = {
            proxyPass = "http://127.0.0.1:3000";
            proxyWebsockets = true;
          };
        };
      };

      security.acme = {
        acceptTerms = true;
        defaults.email = host.email;
      };

      networking.firewall.allowedTCPPorts = [ 80 443 ];
    };
  };
}
```

Run `nixos-rebuild switch` as usual. The server-side Docker daemon pulls the
current `latest` image during the `docker-blog-nextjs` service restart, and
nginx continues to terminate HTTPS and proxy all paths—including
`/_next/image`—to the container. `latest` is convenient for CI-driven
deployment but is mutable; use an image digest instead when reproducibility
is more important. The service uses Docker as root. To inspect images
interactively without `sudo`, add the deploying user to
`users.users.<name>.extraGroups = [ "docker" ]` and start a new login session;
otherwise use `sudo docker ...`.

### Deploy the Docker image from NixOS

The repository can also be deployed without adding its source or flake to the
NixOS configuration. The CI workflow publishes
`ghcr.io/arntanguy/blog-nextjs`. After the first publication, change the
package visibility to **Public** in the package's GitHub settings; public GHCR
images can then be pulled without registry credentials. Reference an immutable
digest from the host configuration:

```nix
{ ... }:

{
  virtualisation.docker.enable = true;

  virtualisation.oci-containers = {
    backend = "docker";
    containers.blog-nextjs = {
      image = "ghcr.io/arntanguy/blog-nextjs@sha256:REPLACE_WITH_IMAGE_DIGEST";
      ports = [ "127.0.0.1:3000:3000" ];
      environment = {
        HOSTNAME = "0.0.0.0";
        NODE_ENV = "production";
        PORT = "3000";
      };
      autoStart = true;
    };
  };

  services.nginx = {
    enable = true;
    recommendedProxySettings = true;
    recommendedTlsSettings = true;
    virtualHosts."blog.arntanguy.fr" = {
      enableACME = true;
      forceSSL = true;
      locations."/" = {
        proxyPass = "http://127.0.0.1:3000";
        proxyWebsockets = true;
      };
    };
  };

  security.acme = {
    acceptTerms = true;
    defaults.email = "admin@example.org";
  };

  networking.firewall.allowedTCPPorts = [ 80 443 ];
}
```

The first activation enables Docker, pulls the image, and starts the
`blog-nextjs` systemd-managed container. The container is reachable only from
the host; public traffic goes through nginx over HTTPS. Point DNS for
`blog.arntanguy.fr` to the server and apply the configuration with:

```bash
sudo nixos-rebuild switch --flake .#server
```

To publish an image from this repository:

```bash
nix build .#docker -o result-docker
docker load < result-docker
docker tag blog-nextjs:latest ghcr.io/arntanguy/blog-nextjs:2026-12-08
docker push ghcr.io/arntanguy/blog-nextjs:2026-12-08
docker pull ghcr.io/arntanguy/blog-nextjs:2026-12-08
docker image inspect --format '{{index .RepoDigests 0}}' ghcr.io/arntanguy/blog-nextjs:2026-12-08
```

Replace `REPLACE_WITH_IMAGE_DIGEST` with the digest returned by the last
command. To update the deployment, publish a new image, change the digest in
the NixOS configuration, and run `nixos-rebuild switch` again. Pinning the
digest prevents an unchanged NixOS configuration from silently receiving a
different application image.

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

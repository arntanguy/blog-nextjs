{
  description = "Arnaud Tanguy's Next.js blog";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
      source = builtins.path {
        path = ./.;
        name = "blog-nextjs-source";
        filter = path: type:
          !(builtins.match ".*/(node_modules|.next|.git)(/.*)?" (toString path) != null);
      };

      blog = pkgs.stdenv.mkDerivation (finalAttrs: {
        pname = "blog-nextjs";
        version = "0.1.0";
        src = source;

        nativeBuildInputs = [
          pkgs.nodejs_22
          pkgs.pnpm_12
          pkgs.pnpmConfigHook
        ];

        pnpmDeps = pkgs.fetchPnpmDeps {
          inherit (finalAttrs) pname version src;
          pnpm = pkgs.pnpm_12;
          fetcherVersion = 5;
          hash = "sha256-nzRC6bBipYynPiZq7ob0ErnXGhzJYATBFsoS/Ne88hY=";
        };

        buildPhase = ''
          runHook preBuild
          pnpm run build
          runHook postBuild
        '';

        installPhase = ''
          runHook preInstall

          mkdir -p "$out"
          cp -r .next/standalone/. "$out/"
          cp -r .next/static "$out/.next/"
          cp -r public "$out/"

          mkdir -p "$out/bin"
          cat > "$out/bin/blog-nextjs" <<EOF
          #!${pkgs.runtimeShell}
          cd "$out"
          exec ${pkgs.nodejs_22}/bin/node "$out/server.js" "\$@"
          EOF
          chmod +x "$out/bin/blog-nextjs"

          runHook postInstall
        '';

        dontStrip = true;
        meta = {
          description = "Arnaud Tanguy's Next.js blog";
          mainProgram = "blog-nextjs";
          platforms = [ system ];
        };
      });
    in {
      packages.${system} = {
        default = blog;
        blog-nextjs = blog;
        docker = pkgs.dockerTools.buildLayeredImage {
          name = "blog-nextjs";
          tag = "latest";
          contents = [
            blog
            pkgs.nodejs_22
          ];
          config = {
            Cmd = [ "${blog}/bin/blog-nextjs" ];
            Env = [
              "NODE_ENV=production"
              "HOSTNAME=0.0.0.0"
              "PORT=3000"
            ];
            ExposedPorts = {
              "3000/tcp" = {};
            };
            WorkingDir = "${blog}";
          };
        };
      };

      apps.${system}.default = {
        type = "app";
        program = "${blog}/bin/blog-nextjs";
      };

      devShells.${system}.default = pkgs.mkShell {
        packages = [
          pkgs.nodejs_22
          pkgs.pnpm_12
        ];
        shellHook = ''
          echo "blog-nextjs development environment"
          echo
          echo "  pnpm dev       Start the Next.js development server"
          echo "  pnpm build     Build the production application"
          echo "  pnpm start     Start the production server"
          echo "  pnpm lint      Run the configured lint command"
          echo
        '';
      };

      nixosModules.default = { config, lib, pkgs, ... }:
        let
          cfg = config.services.blog-nextjs;
          package = self.packages.${system}.default;
        in {
          options.services.blog-nextjs = {
            enable = lib.mkEnableOption "the blog-nextjs service";

            port = lib.mkOption {
              type = lib.types.port;
              default = 3000;
              description = "TCP port on which blog-nextjs listens.";
            };

            environment = lib.mkOption {
              type = lib.types.attrsOf lib.types.str;
              default = {};
              description = "Additional environment variables for blog-nextjs.";
            };

            nginx = {
              enable = lib.mkEnableOption "nginx HTTPS serving for blog-nextjs";

              domain = lib.mkOption {
                type = lib.types.nullOr lib.types.str;
                default = null;
                description = "Public hostname served by nginx.";
              };

              acmeEmail = lib.mkOption {
                type = lib.types.nullOr lib.types.str;
                default = null;
                description = "Email address used by Let's Encrypt for ACME registration.";
              };

              openFirewall = lib.mkOption {
                type = lib.types.bool;
                default = true;
                description = "Open TCP ports 80 and 443 in the NixOS firewall.";
              };
            };
          };

          config = lib.mkIf cfg.enable {
            assertions = [
              {
                assertion = !cfg.nginx.enable || cfg.nginx.domain != null;
                message = "services.blog-nextjs.nginx.domain must be set when nginx is enabled.";
              }
              {
                assertion = !cfg.nginx.enable || cfg.nginx.acmeEmail != null;
                message = "services.blog-nextjs.nginx.acmeEmail must be set when nginx is enabled.";
              }
              {
                assertion = cfg.nginx.enable || cfg.nginx.domain == null;
                message = "services.blog-nextjs.nginx.enable must be true when services.blog-nextjs.nginx.domain is set.";
              }
            ];

            systemd.services.blog-nextjs = {
              description = "blog-nextjs";
              wantedBy = [ "multi-user.target" ];
              after = [ "network.target" ];
              environment = {
                HOSTNAME = if cfg.nginx.enable then "127.0.0.1" else "0.0.0.0";
                NODE_ENV = "production";
                PORT = toString cfg.port;
              } // cfg.environment;
              serviceConfig = {
                ExecStart = "${pkgs.nodejs_22}/bin/node ${package}/server.js";
                WorkingDirectory = package;
                DynamicUser = true;
                Restart = "on-failure";
                StateDirectory = "blog-nextjs";
              };
            };

            services.nginx = lib.mkIf cfg.nginx.enable {
              enable = true;
              recommendedProxySettings = true;
              recommendedTlsSettings = true;
              virtualHosts.${cfg.nginx.domain} = {
                enableACME = true;
                forceSSL = true;
                locations."/" = {
                  proxyPass = "http://127.0.0.1:${toString cfg.port}";
                  proxyWebsockets = true;
                };
              };
            };

            security.acme = lib.mkIf cfg.nginx.enable {
              acceptTerms = true;
              defaults.email = cfg.nginx.acmeEmail;
            };

            networking.firewall.allowedTCPPorts = lib.mkIf (cfg.nginx.enable && cfg.nginx.openFirewall) [
              80
              443
            ];
          };
        };
    };
}

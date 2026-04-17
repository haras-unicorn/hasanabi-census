{
  description = "holy toledo!!!";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/release-25.11";

    flake-parts.url = "github:hercules-ci/flake-parts";
    flake-parts.inputs.nixpkgs-lib.follows = "nixpkgs";
  };

  outputs =
    { flake-parts, ... }@inputs:
    flake-parts.lib.mkFlake
      {
        inherit inputs;
        specialArgs = {
          root = ./.;
        };
      }
      ({
        systems = [
          "x86_64-linux"
          "aarch64-linux"
        ];
        perSystem =
          { pkgs, ... }:
          {
            devShells.default = pkgs.mkShell {
              packages = [
                pkgs.nodejs
                pkgs.typescript
                pkgs.typescript-language-server
                pkgs.nil
                pkgs.nixfmt-rfc-style
                pkgs.marksman
                pkgs.nodePackages.yaml-language-server
                pkgs.nodePackages.vscode-langservers-extracted
                pkgs.taplo
              ];
            };
          };
      });
}

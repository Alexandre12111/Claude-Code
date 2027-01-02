#!/bin/sh
# Installe le SDK officiel puis retire ce que l'application n'utilise pas (agents, organisation, autres hébergeurs) : l'envoi vers WordPress reste léger.
set -e
cd "$(dirname "$0")"
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --no-interaction --prefer-dist -q
cd vendor/anthropic-ai/sdk
for d in Organization UserProfiles Skills Files Bedrock Foundry Vertex Aws GoogleCloud; do rm -rf "src/$d"; done
for d in Organization Sessions Agents Bedrock UserProfiles Deployments DeploymentRuns Vaults Environments MemoryStores Compliance Dreams Skills Tunnels Files Webhooks; do rm -rf "src/Beta/$d"; done
rm -f CHANGELOG.md CONTRIBUTING.md REVIEW.md MIGRATION.md SECURITY.md phpstan.dist.neon phpunit.xml.dist
cd ../../..
COMPOSER_ALLOW_SUPERUSER=1 composer dump-autoload --no-dev -o -q
echo "SDK prêt : $(find vendor -type f | wc -l) fichiers, $(du -sh vendor | cut -f1)"

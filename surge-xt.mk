######################################
#
# surge-xt
#
# Surge XT and the smaller Surge XT-S for the MOD Dwarf. Upload this file at
# https://builder.mod.audio/buildroot with the unit connected over USB.
#
# The plugin is ready-built in the repo, because Surge needs a newer compiler
# than the builder has. Its source and build script are in the same commit.
# For 64-bit units only (not the Duo).
#
######################################

SURGE_XT_VERSION = 2a06570ddb1ed0ed0f1803b38d46984b66fff0dd
SURGE_XT_SITE = https://github.com/guky667/surge-xt-mod.git
SURGE_XT_SITE_METHOD = git
SURGE_XT_BUNDLES = surge-xt.lv2

define SURGE_XT_BUILD_CMDS
endef

define SURGE_XT_INSTALL_TARGET_CMDS
	mkdir -p $(TARGET_DIR)/usr/lib/lv2
	cp -r $(@D)/surge-xt.lv2 $(TARGET_DIR)/usr/lib/lv2/
endef

$(eval $(generic-package))

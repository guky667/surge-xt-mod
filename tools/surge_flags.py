"""Prints the defines and include paths Surge compiles its own engine with (from build.ninja)."""
import re
import sys

text = open(sys.argv[1] + "/build.ninja").read()
block = text[text.index("build src/common/CMakeFiles/surge-common.dir/SurgeSynthesizer.cpp.o"):]
print(re.search(r"DEFINES = (.*)", block)[1], re.search(r"INCLUDES = (.*)", block)[1])

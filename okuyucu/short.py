# Keep gcc's Windows command below the CreateProcess length limit in deep paths.
Import("env")
import os
if os.name == 'nt':
    def shorten(target, source, env, for_signature):
        flags=[]
        for path in env.get('CPPPATH', []):
            value=env.subst(str(path))
            if not value:
                continue
            if os.path.isabs(value):
                try:
                    value=os.path.relpath(value,env["PROJECT_DIR"])
                except ValueError:
                    pass
            flags.append("-I" + value.replace('\\','/'))
        return flags
    env.Replace(_CPPINCFLAGS=shorten)

# Keep user-specific paths out of __FILE__ in published device images.
root = os.path.abspath(os.path.join(env["PROJECT_DIR"], "..")).replace("\\","/")
env.Append(CCFLAGS=["-fmacro-prefix-map=" + root + "=gambit"])

import { MessageSquare, Users, Mail, Lock, Sparkles } from "lucide-react";

const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div className="hidden lg:flex items-center justify-center bg-base-200 p-12">
      <div className="max-w-md text-center">
        {/* Pattern Grid with Icons */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className={`aspect-square rounded-2xl bg-primary/10 flex items-center justify-center
                ${i % 2 === 0 ? "animate-pulse" : ""}
                ${i === 4 ? "bg-primary/20" : ""}
                hover:scale-105 transition-transform duration-300`}
            >
              {i === 0 && <MessageSquare className="size-6 text-primary" />}
              {i === 1 && <Users className="size-6 text-primary" />}
              {i === 2 && <Mail className="size-6 text-primary" />}
              {i === 3 && <Lock className="size-6 text-primary" />}
              {i === 4 && <Sparkles className="size-8 text-primary" />}
              {i === 5 && <MessageSquare className="size-6 text-primary" />}
              {i === 6 && <Users className="size-6 text-primary" />}
              {i === 7 && <Mail className="size-6 text-primary" />}
              {i === 8 && <Lock className="size-6 text-primary" />}
            </div>
          ))}
        </div>

        {/* Title and Subtitle */}
        <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          {title}
        </h2>
        <p className="text-base-content/70 mb-8">
          {subtitle}
        </p>

        {/* Feature List */}
        <div className="space-y-3 text-left">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-base-300/30">
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageSquare className="size-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">Real-time Chat</p>
              <p className="text-sm text-base-content/60">Instant messaging with friends</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-base-300/30">
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="size-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">Connect with Friends</p>
              <p className="text-sm text-base-content/60">Build your network</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-base-300/30">
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="size-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">Secure & Private</p>
              <p className="text-sm text-base-content/60">Your data is protected</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthImagePattern;
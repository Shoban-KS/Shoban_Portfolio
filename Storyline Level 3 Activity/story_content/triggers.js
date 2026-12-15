function ExecuteScript(strId, triggerObject)
{
  switch (strId)
  {
      case "5n632vN1RqS":
        Script1(triggerObject);
        break;
      case "6UxPz2RDs7k":
        Script2(triggerObject);
        break;
  }
}

window.InitExecuteScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
var jumpToSlide = player.jumpToSlide;
var jumpToScene = player.jumpToScene;
var jumpToNextSlide = player.jumpToNextSlide;
var jumpToPreviousSlide = player.jumpToPreviousSlide;
var replayTimeline = player.replayTimeline;
var showLayer = player.showLayer;
var hideLayer = player.hideLayer;
var pauseTimeline = player.pauseTimeline;
var resumeTimeline = player.resumeTimeline;
var seekTimeline = player.seekTimeline;
};

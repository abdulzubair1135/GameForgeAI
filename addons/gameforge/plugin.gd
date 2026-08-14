@tool
extends EditorPlugin

const RECONNECT_DELAY = 5.0
const DEFAULT_PORT = 8392
const WS_URL = "ws://127.0.0.1:8392"

var _ws: WebSocketPeer = WebSocketPeer.new()
var _connected: bool = false
var _reconnect_timer: float = 0.0

func _enter_tree() -> void:
	print("GameForge AI integration addon loaded.")
	_connect_to_server()

func _exit_tree() -> void:
	_ws.close()
	print("GameForge AI integration addon unloaded.")

func _connect_to_server() -> void:
	_connected = false
	var err = _ws.connect_to_url(WS_URL)
	if err != OK:
		printerr("GameForge AI Sync: Failed to initiate WebSocket connection: ", err)
		_reconnect_timer = RECONNECT_DELAY
	else:
		print("GameForge AI Sync: Connecting to ", WS_URL)

func _process(delta: float) -> void:
	_ws.poll()
	var state = _ws.get_ready_state()
	
	if state == WebSocketPeer.STATE_OPEN:
		if not _connected:
			_connected = true
			print("GameForge AI Sync: Connection established with sync server.")
			
		while _ws.get_available_packet_count() > 0:
			var packet = _ws.get_packet()
			var text = packet.get_string_from_utf8()
			_handle_message(text)
			
	elif state == WebSocketPeer.STATE_CLOSED:
		if _connected:
			_connected = false
			print("GameForge AI Sync: Connection closed.")
		
		_reconnect_timer -= delta
		if _reconnect_timer <= 0.0:
			_connect_to_server()
			_reconnect_timer = RECONNECT_DELAY
			
	elif state == WebSocketPeer.STATE_CONNECTING:
		# Still attempting connection
		pass

func _handle_message(json_text: String) -> void:
	var json = JSON.new()
	var err = json.parse(json_text)
	if err != OK:
		printerr("GameForge AI Sync: Failed to parse incoming JSON: ", json_text)
		return
		
	var payload = json.get_data()
	if typeof(payload) != TYPE_DICTIONARY:
		return
		
	var event = payload.get("event", "")
	var data = payload.get("data", {})
	
	match event:
		"sync:file_modified":
			var file_path = data.get("path", "")
			if file_path != "":
				print("GameForge AI Sync: Reloading modified asset: ", file_path)
				var fs = EditorInterface.get_resource_filesystem()
				if fs:
					if file_path.begins_with("res://"):
						fs.reimport_files([file_path])
					else:
						# If it's a relative path to workspace, scan everything
						fs.scan()
				else:
					printerr("GameForge AI Sync: EditorInterface filesystem is unavailable.")
			else:
				# General project scan if no specific file given
				var fs = EditorInterface.get_resource_filesystem()
				if fs:
					fs.scan()
		"sync:status_updated":
			var msg = data.get("msg", "")
			if msg != "":
				print("GameForge AI Sync message: ", msg)
		"sync:heartbeat":
			# Handled silently
			pass
		_:
			# Unknown events are logged under debug
			print("GameForge AI Sync: Received unhandled event: ", event)
